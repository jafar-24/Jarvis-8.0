package com.jafar.jarvis8

import android.Manifest
import android.annotation.SuppressLint
import android.content.pm.PackageManager
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.util.Log
import android.view.View
import android.webkit.ConsoleMessage
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import java.util.Locale

class MainActivity : ComponentActivity(), TextToSpeech.OnInitListener {
    private lateinit var webView: WebView
    private var recognizer: SpeechRecognizer? = null
    private var tts: TextToSpeech? = null
    private val handler = Handler(Looper.getMainLooper())

    private var wakeEnabled = false
    private var commandMode = false
    private var speaking = false
    private var speechReady = false
    private var recognitionRunning = false
    private var permissionPending = false
    private var resumed = false
    private var generation = 0

    private val wakePhrases = listOf(
        "hey jarvis",
        "wake up jarvis",
        "look alive jarvis",
        "jarvis are you there",
        "jarvis online",
        "rise and shine jarvis",
        "good morning jarvis",
        "are you awake jarvis",
        "come online jarvis",
        "jarvis i need you",
        "wake jarvis",
        "jarvis"
    )

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enterImmersiveMode()
        tts = TextToSpeech(this, this)

        webView = WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.allowFileAccess = true
            settings.allowContentAccess = false
            settings.javaScriptCanOpenWindowsAutomatically = false
            addJavascriptInterface(VoiceBridge(), "AndroidVoice")
            webViewClient = WebViewClient()
            webChromeClient = object : WebChromeClient() {
                override fun onConsoleMessage(message: ConsoleMessage): Boolean {
                    Log.d("JARVIS_CORE", "${message.message()} -- line ${message.lineNumber()}")
                    return true
                }
            }
            setBackgroundColor(android.graphics.Color.rgb(3, 8, 17))
            loadUrl("file:///android_asset/index.html")
        }
        setContentView(webView)
    }

    override fun onInit(status: Int) {
        speechReady = status == TextToSpeech.SUCCESS
        if (speechReady) {
            tts?.language = Locale.getDefault()
            tts?.setSpeechRate(1.0f)
            tts?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                override fun onStart(utteranceId: String?) {
                    speaking = true
                    runOnUiThread { notifyJs("onSpeaking", "true") }
                }

                override fun onDone(utteranceId: String?) {
                    speaking = false
                    runOnUiThread {
                        notifyJs("onSpeaking", "false")
                        if (wakeEnabled && resumed) {
                            val state = if (commandMode) "LISTENING FOR YOUR COMMAND" else "STANDBY — SAY LOOK ALIVE, JARVIS"
                            notifyJs("onVoiceState", quote(state))
                            startRecognition()
                        }
                    }
                }

                @Deprecated("Deprecated in Java")
                override fun onError(utteranceId: String?) {
                    speaking = false
                    runOnUiThread {
                        notifyJs("onSpeaking", "false")
                        if (wakeEnabled && resumed) startRecognition()
                    }
                }
            })
        }
    }

    private inner class VoiceBridge {
        @JavascriptInterface
        fun startWakeListener() = runOnUiThread {
            wakeEnabled = true
            if (ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                permissionPending = true
                ActivityCompat.requestPermissions(this@MainActivity, arrayOf(Manifest.permission.RECORD_AUDIO), 8108)
            } else {
                beginWakeMode()
            }
        }

        @JavascriptInterface
        fun stopWakeListener() = runOnUiThread {
            wakeEnabled = false
            commandMode = false
            generation++
            stopRecognition()
            tts?.stop()
            speaking = false
            notifyJs("onSpeaking", "false")
            notifyJs("onVoiceState", quote("VOICE DISABLED"))
        }

        @JavascriptInterface
        fun returnToStandby() = runOnUiThread {
            if (!wakeEnabled || !resumed) return@runOnUiThread
            commandMode = false
            tts?.stop()
            speaking = false
            stopRecognition()
            notifyJs("onSpeaking", "false")
            notifyJs("onVoiceState", quote("STANDBY — SAY LOOK ALIVE, JARVIS"))
            handler.postDelayed({ startRecognition() }, 300)
        }

        @JavascriptInterface
        fun stopSpeaking() = runOnUiThread {
            tts?.stop()
            speaking = false
            notifyJs("onSpeaking", "false")
            if (wakeEnabled && resumed) {
                commandMode = true
                notifyJs("onVoiceState", quote("INTERRUPTED — LISTENING, SIR"))
                stopRecognition()
                handler.postDelayed({ startRecognition() }, 250)
            }
        }

        @JavascriptInterface
        fun speak(text: String) = runOnUiThread { speakText(text) }
    }

    private fun beginWakeMode() {
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            notifyJs("onVoiceError", quote("Speech recognition is unavailable on this device."))
            wakeEnabled = false
            return
        }
        commandMode = false
        notifyJs("onVoiceState", quote("STANDBY — SAY LOOK ALIVE, JARVIS"))
        startRecognition()
    }

    private fun startRecognition() {
        if (!wakeEnabled || !resumed || recognitionRunning) return
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) return

        if (recognizer == null) {
            recognizer = SpeechRecognizer.createSpeechRecognizer(this).also { sr ->
                sr.setRecognitionListener(object : RecognitionListener {
                    override fun onReadyForSpeech(params: Bundle?) {
                        recognitionRunning = true
                        notifyJs("onListening", "true")
                    }
                    override fun onBeginningOfSpeech() {}
                    override fun onRmsChanged(rmsdB: Float) {}
                    override fun onBufferReceived(buffer: ByteArray?) {}
                    override fun onEndOfSpeech() { recognitionRunning = false }

                    override fun onError(error: Int) {
                        recognitionRunning = false
                        if (wakeEnabled && resumed) {
                            handler.postDelayed({ startRecognition() }, 600)
                        }
                    }

                    override fun onResults(results: Bundle?) {
                        recognitionRunning = false
                        val heard = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull().orEmpty()
                        if (speaking) {
                            if (isInterruptPhrase(heard)) interruptSpeech()
                            else handler.postDelayed({ startRecognition() }, 300)
                        } else {
                            processRecognisedSpeech(heard)
                        }
                    }

                    override fun onPartialResults(partialResults: Bundle?) {
                        val heard = partialResults?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull().orEmpty()
                        if (speaking && isInterruptPhrase(heard)) interruptSpeech()
                    }

                    override fun onEvent(eventType: Int, params: Bundle?) {}
                })
            }
        }

        try {
            val intent = android.content.Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3)
                putExtra(RecognizerIntent.EXTRA_LANGUAGE, Locale.getDefault().toLanguageTag())
                putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, packageName)
            }
            recognitionRunning = true
            recognizer?.startListening(intent)
        } catch (error: Exception) {
            recognitionRunning = false
            Log.e("JARVIS_CORE", "Could not start speech recognition", error)
            handler.postDelayed({ startRecognition() }, 900)
        }
    }

    private fun processRecognisedSpeech(raw: String) {
        val heard = raw.trim()
        if (heard.isBlank() || !wakeEnabled || !resumed) {
            if (wakeEnabled && resumed) handler.postDelayed({ startRecognition() }, 400)
            return
        }

        val normal = normalise(heard)
        if (!commandMode) {
            val matchedWake = wakePhrases.any { normalise(it) == normal || normal.contains(normalise(it)) }
            if (matchedWake) {
                commandMode = true
                notifyJs("onWakePhrase", "null")
                speakText("Yes, Sir?")
            } else {
                handler.postDelayed({ startRecognition() }, 350)
            }
        } else {
            commandMode = false
            notifyJs("onCommandRecognized", quote(heard))
        }
    }

    private fun normalise(value: String): String =
        value.lowercase(Locale.ROOT)
            .replace(Regex("[^a-z0-9 ]"), " ")
            .replace(Regex("\\s+"), " ")
            .trim()

    private fun isInterruptPhrase(text: String): Boolean {
        val normal = normalise(text)
        return normal == "enough" ||
            normal.endsWith(" enough") ||
            normal == "stop talking" ||
            normal == "silence jarvis" ||
            normal == "thats enough" ||
            normal == "cut it out" ||
            normal == "jarvis stop" ||
            normal == "be quiet" ||
            normal == "hold your response"
    }

    private fun interruptSpeech() {
        tts?.stop()
        speaking = false
        commandMode = true
        stopRecognition()
        notifyJs("onSpeaking", "false")
        notifyJs("onVoiceState", quote("INTERRUPTED — LISTENING, SIR"))
        handler.postDelayed({ startRecognition() }, 250)
    }

    private fun speakText(text: String) {
        if (!speechReady || text.isBlank()) return
        speaking = true
        val id = "jarvis-${System.currentTimeMillis()}"
        tts?.speak(text, TextToSpeech.QUEUE_FLUSH, null, id)

        // Best-effort voice interruption while TTS is speaking.
        // Some Android speech-recognition providers cannot listen during playback.
        if (wakeEnabled && resumed) {
            handler.postDelayed({ startRecognition() }, 350)
        }
    }

    private fun stopRecognition() {
        recognitionRunning = false
        try { recognizer?.cancel() } catch (_: Exception) {}
        notifyJs("onListening", "false")
    }

    private fun notifyJs(function: String, argument: String) {
        if (::webView.isInitialized) {
            webView.post {
                webView.evaluateJavascript(
                    "window.JARVIS_NATIVE && window.JARVIS_NATIVE.$function($argument);",
                    null
                )
            }
        }
    }

    private fun quote(value: String): String = org.json.JSONObject.quote(value)

    @Suppress("DEPRECATION")
    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == 8108 && permissionPending) {
            permissionPending = false
            if (grantResults.isNotEmpty() && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                beginWakeMode()
            } else {
                wakeEnabled = false
                notifyJs("onVoiceError", quote("Microphone permission was not granted, Sir."))
                notifyJs("onVoiceState", quote("MICROPHONE PERMISSION REQUIRED"))
            }
        }
    }

    override fun onResume() {
        super.onResume()
        resumed = true
        if (wakeEnabled && ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
            handler.postDelayed({ startRecognition() }, 350)
        }
    }

    override fun onPause() {
        resumed = false
        stopRecognition()
        super.onPause()
    }

    @Suppress("DEPRECATION")
    private fun enterImmersiveMode() {
        window.decorView.systemUiVisibility = (
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY or
                View.SYSTEM_UI_FLAG_FULLSCREEN or
                View.SYSTEM_UI_FLAG_HIDE_NAVIGATION or
                View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN or
                View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION or
                View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            )
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) enterImmersiveMode()
    }

    override fun onDestroy() {
        wakeEnabled = false
        generation++
        stopRecognition()
        recognizer?.destroy()
        tts?.stop()
        tts?.shutdown()
        webView.destroy()
        super.onDestroy()
    }
}