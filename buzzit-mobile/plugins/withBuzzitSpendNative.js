const fs = require('fs');
const path = require('path');
const {
  withAndroidManifest,
  withDangerousMod,
  withGradleProperties,
  withMainApplication,
} = require('@expo/config-plugins');

const KOTLIN_PACKAGE = 'com.buzzit.app.spend';

const SPEND_PARSER_KT = `package ${KOTLIN_PACKAGE}

import java.util.Locale

data class ParsedSpend(
  val amount: Double,
  val merchant: String,
  val referenceId: String?,
  val packageName: String,
  val rawTitle: String,
  val timestamp: Long
)

sealed class ParseOutcome {
  data class Matched(val spend: ParsedSpend) : ParseOutcome()
  data class Skipped(val reason: String) : ParseOutcome()
}

object SpendParser {
  private val BLOCKED_NOTIFICATION_PACKAGES = setOf(
    "com.buzzit.app",
    "com.android.systemui",
    "com.whatsapp",
    "com.whatsapp.w4b",
    "org.telegram.messenger",
    "com.instagram.android",
    "com.facebook.katana",
    "com.facebook.orca",
    "com.snapchat.android",
    "com.twitter.android",
    "com.google.android.youtube",
    "com.android.chrome"
  )

  private val ALLOWED_PAYMENT_AND_SMS_PACKAGES = setOf(
    "com.google.android.apps.nbu.paisa.user",
    "com.phonepe.app",
    "net.one97.paytm",
    "in.org.npci.upiapp",
    "com.dreamplug.androidapp",
    "in.amazon.mShop.android.shopping",
    "com.google.android.apps.messaging",
    "com.samsung.android.messaging",
    "com.android.mms",
    "com.android.messaging",
    "com.miui.mms",
    "com.oneplus.mms",
    "com.coloros.mms",
    "com.vivo.message",
    "com.snapwork.hdfc",
    "com.csam.icici.bank.imobile",
    "com.sbi.lotusintouch",
    "com.sbi.upi",
    "com.axis.mobile",
    "com.msf.kbank.mobile",
    "com.bob.mobile",
    "com.freecharge.android",
    "com.mobikwik_new",
    "com.famapp",
    "money.jupiter",
    "club.cred.android"
  )

  private val HARD_IGNORE_KEYWORDS = listOf(
    "one time password",
    "verification code",
    "is your otp",
    "otp is",
    "otp:",
    "login otp",
    "payment failed",
    "transaction failed",
    "has failed",
    "declined",
    "unsuccessful",
    "mandate created",
    "autopay setup",
    "requesting money",
    "has requested",
    "payment request"
  )

  private val CREDIT_ONLY_PHRASES = listOf(
    "credited to your",
    "credited with",
    "has sent you",
    "received from",
    "money received",
    "received rs",
    "received ₹",
    "received inr",
    "refund of",
    "cashback credited",
    "deposited in"
  )

  private val DEBIT_KEYWORDS = listOf(
    "debited",
    "spent",
    "paid",
    "sent rs",
    "sent ₹",
    "sent inr",
    "sent from",
    "payment of",
    "withdrawn",
    "deducted",
    "transferred",
    "trf to",
    "paid to",
    "you paid",
    "debited by"
  )

  private val CURRENCY_PREFIX_REGEX = Regex(
    "(?:₹|rs\\\\.?|inr)\\\\s*([\\\\d,]+(?:\\\\.\\\\d{1,2})?)",
    RegexOption.IGNORE_CASE
  )
  private val CURRENCY_SUFFIX_REGEX = Regex(
    "([\\\\d,]+(?:\\\\.\\\\d{1,2})?)\\\\s*(?:rs\\\\.?|inr)",
    RegexOption.IGNORE_CASE
  )
  private val DEBIT_AMOUNT_FALLBACK_REGEX = Regex(
    "(?:debited|spent|paid|sent|deducted|withdrawn)(?:\\\\s+(?:by|of|for))?\\\\s+([\\\\d,]+(?:\\\\.\\\\d{1,2})?)",
    RegexOption.IGNORE_CASE
  )
  private val MERCHANT_REGEX = Regex(
    "(?:trf\\\\s+to|paid\\\\s+to|sent\\\\s+to|transfer\\\\s+to|you\\\\s+paid|to|at|towards)\\\\s+([A-Za-z0-9][A-Za-z0-9 &._'@-]{1,30})",
    RegexOption.IGNORE_CASE
  )
  private val REF_REGEX = Regex(
    "(?:utr|ref(?:\\\\s*no)?|txn(?:\\\\s*id)?|upi\\\\s*ref(?:\\\\s*no)?)\\\\s*[:#-]?\\\\s*([A-Za-z0-9]{6,24})",
    RegexOption.IGNORE_CASE
  )

  fun isPackageEligible(packageName: String): Boolean {
    if (BLOCKED_NOTIFICATION_PACKAGES.contains(packageName)) return false
    if (ALLOWED_PAYMENT_AND_SMS_PACKAGES.contains(packageName)) return true
    val lower = packageName.lowercase(Locale.ROOT)
    return lower.contains("upi") ||
      lower.contains("bank") ||
      lower.contains("pay") ||
      lower.contains("mms") ||
      lower.contains("sms") ||
      lower.contains("messag")
  }

  fun parseNotification(
    packageName: String,
    title: String,
    text: String,
    timestamp: Long = System.currentTimeMillis()
  ): ParseOutcome {
    if (!isPackageEligible(packageName)) {
      return ParseOutcome.Skipped("PACKAGE_IGNORED")
    }
    return parseCommon(sourceTag = packageName, title = title, text = text, timestamp = timestamp, isSms = false)
  }

  fun parseSms(
    sender: String,
    body: String,
    timestamp: Long = System.currentTimeMillis()
  ): ParseOutcome {
    return parseCommon(sourceTag = "sms:$sender", title = sender, text = body, timestamp = timestamp, isSms = true)
  }

  private fun parseCommon(
    sourceTag: String,
    title: String,
    text: String,
    timestamp: Long,
    isSms: Boolean
  ): ParseOutcome {
    val combined = "$title $text".trim()
    if (combined.isEmpty()) return ParseOutcome.Skipped("EMPTY")

    val lower = combined.lowercase(Locale.ROOT)

    if (HARD_IGNORE_KEYWORDS.any { lower.contains(it) }) {
      return ParseOutcome.Skipped("OTP_OR_FAILED")
    }
    if (Regex("\\\\botp\\\\b", RegexOption.IGNORE_CASE).containsMatchIn(lower)) {
      return ParseOutcome.Skipped("OTP")
    }

    val hasDebit = DEBIT_KEYWORDS.any { lower.contains(it) }
    val hasCreditPhrase = CREDIT_ONLY_PHRASES.any { lower.contains(it) } ||
      (lower.contains("credited") && !lower.contains("debited"))

    if (hasCreditPhrase && !hasDebit) {
      return ParseOutcome.Skipped("CREDIT_IGNORED")
    }
    if (!hasDebit) {
      return ParseOutcome.Skipped("NOT_DEBIT")
    }
    if (isSms && !hasBankOrUpiContext(lower)) {
      return ParseOutcome.Skipped("NO_BANK_CONTEXT")
    }

    val match = CURRENCY_PREFIX_REGEX.find(combined)
      ?: CURRENCY_SUFFIX_REGEX.find(combined)
      ?: DEBIT_AMOUNT_FALLBACK_REGEX.find(combined)
      ?: return ParseOutcome.Skipped("NO_AMOUNT")

    val rawAmount = match.groupValues[1].replace(",", "")
    val amount = rawAmount.toDoubleOrNull() ?: return ParseOutcome.Skipped("INVALID_AMOUNT")
    if (amount <= 0.0 || amount > 500000.0) {
      return ParseOutcome.Skipped("OUT_OF_RANGE")
    }

    val merchantMatch = MERCHANT_REGEX.find(text) ?: MERCHANT_REGEX.find(title)
    val extractedMerchant = merchantMatch?.groupValues?.get(1)
      ?.trim()
      ?.split(Regex("\\\\s+(?:on|using|via|from|ref|refno|utr|avl|bal|date|for|if)\\\\b", RegexOption.IGNORE_CASE))
      ?.firstOrNull()
      ?.trim()
      ?.takeIf { it.length >= 2 && !it.lowercase(Locale.ROOT).startsWith("your a/c") }

    val merchant = extractedMerchant ?: cleanFallbackMerchant(title, sourceTag)
    val referenceId = REF_REGEX.find(combined)?.groupValues?.get(1)

    return ParseOutcome.Matched(
      ParsedSpend(
        amount = amount,
        merchant = merchant,
        referenceId = referenceId,
        packageName = sourceTag,
        rawTitle = title,
        timestamp = timestamp
      )
    )
  }

  private fun hasBankOrUpiContext(lower: String): Boolean {
    return lower.contains("a/c") ||
      lower.contains("acct") ||
      lower.contains("account") ||
      lower.contains("upi") ||
      lower.contains("card") ||
      lower.contains("bank") ||
      lower.contains("vpa") ||
      lower.contains("utr") ||
      lower.contains("ref") ||
      lower.contains("bal") ||
      lower.contains("₹") ||
      lower.contains("rs.") ||
      lower.contains("rs ") ||
      lower.contains("inr")
  }

  private fun cleanFallbackMerchant(title: String, sourceTag: String): String {
    val cleanedTitle = title.trim()
    if (cleanedTitle.length in 2..28 &&
      !cleanedTitle.contains("₹") &&
      !cleanedTitle.lowercase(Locale.ROOT).contains("debited")
    ) {
      return cleanedTitle
    }
    return when {
      sourceTag.contains("paisa") -> "Google Pay"
      sourceTag.contains("phonepe") -> "PhonePe"
      sourceTag.contains("paytm") -> "Paytm"
      sourceTag.contains("amazon") -> "Amazon Pay"
      sourceTag.startsWith("sms:") -> "Bank Spend"
      else -> "UPI Spend"
    }
  }
}
`;

const SPEND_EVENT_STORE_KT = `package ${KOTLIN_PACKAGE}

import android.content.Context
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.WritableMap
import org.json.JSONArray
import org.json.JSONObject
import kotlin.math.abs

object SpendEventStore {
  private const val PREFS_NAME = "buzzit_spend_listener_prefs"
  private const val KEY_PENDING = "pending_spends"
  private const val KEY_RECENT_DEDUPE = "recent_dedupe"
  private const val KEY_DEBUG_LOGS = "debug_logs"
  private const val DEDUPE_WINDOW_MS = 120_000L

  @Volatile
  private var liveListener: ((WritableMap) -> Unit)? = null

  fun setLiveListener(listener: ((WritableMap) -> Unit)?) {
    liveListener = listener
  }

  @Synchronized
  fun logDebug(context: Context, source: String, label: String, status: String) {
    val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    val oldArr = runCatching {
      JSONArray(prefs.getString(KEY_DEBUG_LOGS, "[]") ?: "[]")
    }.getOrDefault(JSONArray())

    val entry = JSONObject().apply {
      put("ts", System.currentTimeMillis())
      put("source", source)
      put("label", label.take(48))
      put("status", status)
    }

    val nextArr = JSONArray()
    nextArr.put(entry)
    val limit = minOf(oldArr.length(), 19)
    for (i in 0 until limit) {
      nextArr.put(oldArr.get(i))
    }
    prefs.edit().putString(KEY_DEBUG_LOGS, nextArr.toString()).apply()
  }

  @Synchronized
  fun getDebugLogs(context: Context): List<JSONObject> {
    val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    val arr = runCatching {
      JSONArray(prefs.getString(KEY_DEBUG_LOGS, "[]") ?: "[]")
    }.getOrDefault(JSONArray())
    val out = mutableListOf<JSONObject>()
    for (i in 0 until arr.length()) {
      arr.optJSONObject(i)?.let { out.add(it) }
    }
    return out
  }

  @Synchronized
  fun clearDebugLogs(context: Context) {
    val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    prefs.edit().putString(KEY_DEBUG_LOGS, "[]").apply()
  }

  @Synchronized
  fun recordSpend(context: Context, spend: ParsedSpend, sourceKind: String = "AUTO"): Boolean {
    val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    if (isDuplicate(prefs.getString(KEY_RECENT_DEDUPE, "[]") ?: "[]", spend)) {
      logDebug(context, sourceKind, spend.merchant, "DEDUPED ₹\${spend.amount.toInt()}")
      return false
    }

    val updatedDedupe = appendDedupeEntry(prefs.getString(KEY_RECENT_DEDUPE, "[]") ?: "[]", spend)
    logDebug(context, sourceKind, spend.merchant, "MATCHED ₹\${spend.amount.toInt()}")

    val listener = liveListener
    if (listener != null) {
      prefs.edit().putString(KEY_RECENT_DEDUPE, updatedDedupe).apply()
      listener.invoke(spend.toWritableMap())
      return true
    }

    val pendingArray = runCatching {
      JSONArray(prefs.getString(KEY_PENDING, "[]") ?: "[]")
    }.getOrDefault(JSONArray())

    pendingArray.put(spend.toJson())
    prefs.edit()
      .putString(KEY_PENDING, pendingArray.toString())
      .putString(KEY_RECENT_DEDUPE, updatedDedupe)
      .apply()
    return true
  }

  @Synchronized
  fun drainPending(context: Context): List<JSONObject> {
    val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    val raw = prefs.getString(KEY_PENDING, "[]") ?: "[]"
    val arr = runCatching { JSONArray(raw) }.getOrDefault(JSONArray())
    if (arr.length() == 0) return emptyList()

    val result = mutableListOf<JSONObject>()
    for (i in 0 until arr.length()) {
      arr.optJSONObject(i)?.let { result.add(it) }
    }
    prefs.edit().putString(KEY_PENDING, "[]").apply()
    return result
  }

  private fun isDuplicate(rawDedupe: String, spend: ParsedSpend): Boolean {
    val arr = runCatching { JSONArray(rawDedupe) }.getOrDefault(JSONArray())
    val now = spend.timestamp
    for (i in 0 until arr.length()) {
      val item = arr.optJSONObject(i) ?: continue
      val prevTs = item.optLong("ts", 0L)
      val prevAmt = item.optDouble("amount", -1.0)
      val prevRef = item.optString("ref", "")

      if (!spend.referenceId.isNullOrBlank() && spend.referenceId == prevRef) {
        return true
      }
      if (abs(now - prevTs) <= DEDUPE_WINDOW_MS && abs(spend.amount - prevAmt) < 0.01) {
        return true
      }
    }
    return false
  }

  private fun appendDedupeEntry(rawDedupe: String, spend: ParsedSpend): String {
    val oldArr = runCatching { JSONArray(rawDedupe) }.getOrDefault(JSONArray())
    val cutoff = System.currentTimeMillis() - 86_400_000L
    val nextArr = JSONArray()
    for (i in 0 until oldArr.length()) {
      val item = oldArr.optJSONObject(i) ?: continue
      if (item.optLong("ts", 0L) >= cutoff) {
        nextArr.put(item)
      }
    }
    nextArr.put(
      JSONObject().apply {
        put("ts", spend.timestamp)
        put("amount", spend.amount)
        put("ref", spend.referenceId ?: "")
      }
    )
    return nextArr.toString()
  }

  private fun ParsedSpend.toJson(): JSONObject = JSONObject().apply {
    put("amount", amount)
    put("merchant", merchant)
    put("referenceId", referenceId ?: "")
    put("packageName", packageName)
    put("timestamp", timestamp)
  }

  private fun ParsedSpend.toWritableMap(): WritableMap = Arguments.createMap().apply {
    putDouble("amount", amount)
    putString("merchant", merchant)
    putString("referenceId", referenceId ?: "")
    putString("packageName", packageName)
    putDouble("timestamp", timestamp.toDouble())
  }
}
`;

const NOTIF_SERVICE_KT = `package ${KOTLIN_PACKAGE}

import android.app.Notification
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification

class BuzzitNotificationListenerService : NotificationListenerService() {
  override fun onNotificationPosted(sbn: StatusBarNotification?) {
    if (sbn == null) return
    val pkg = sbn.packageName.orEmpty()
    if (pkg == applicationContext.packageName) return

    val notification = sbn.notification ?: return
    if ((notification.flags and Notification.FLAG_GROUP_SUMMARY) != 0) return

    val extras = notification.extras ?: return
    val title = extras.getCharSequence(Notification.EXTRA_TITLE)?.toString().orEmpty()
    val bigText = extras.getCharSequence(Notification.EXTRA_BIG_TEXT)?.toString()
    val mainText = extras.getCharSequence(Notification.EXTRA_TEXT)?.toString().orEmpty()
    val subText = extras.getCharSequence(Notification.EXTRA_SUB_TEXT)?.toString().orEmpty()
    val lines = extras.getCharSequenceArray(Notification.EXTRA_TEXT_LINES)
      ?.joinToString(" ") { it.toString() }
      .orEmpty()

    val body = listOfNotNull(bigText, mainText, subText, lines)
      .filter { it.isNotBlank() }
      .distinct()
      .joinToString(" ")

    when (val outcome = SpendParser.parseNotification(pkg, title, body, sbn.postTime)) {
      is ParseOutcome.Matched -> {
        SpendEventStore.recordSpend(applicationContext, outcome.spend, "NOTIF")
      }
      is ParseOutcome.Skipped -> {
        if (outcome.reason != "PACKAGE_IGNORED" && outcome.reason != "EMPTY") {
          SpendEventStore.logDebug(applicationContext, "NOTIF", "$pkg:$title", outcome.reason)
        }
      }
    }
  }
}
`;

const SMS_RECEIVER_KT = `package ${KOTLIN_PACKAGE}

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.provider.Telephony

class BuzzitSmsReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    if (intent.action != Telephony.Sms.Intents.SMS_RECEIVED_ACTION) return
    val messages = Telephony.Sms.Intents.getMessagesFromIntent(intent)
    if (messages.isNullOrEmpty()) return

    val grouped = linkedMapOf<String, Pair<StringBuilder, Long>>()
    for (msg in messages) {
      val sender = msg.displayOriginatingAddress ?: msg.originatingAddress ?: "SMS"
      val body = msg.messageBody ?: continue
      val existing = grouped[sender]
      if (existing == null) {
        grouped[sender] = Pair(StringBuilder(body), msg.timestampMillis)
      } else {
        existing.first.append(body)
      }
    }

    for ((sender, pair) in grouped) {
      val fullBody = pair.first.toString()
      val ts = pair.second
      when (val outcome = SpendParser.parseSms(sender, fullBody, ts)) {
        is ParseOutcome.Matched -> {
          SpendEventStore.recordSpend(context.applicationContext, outcome.spend, "SMS")
        }
        is ParseOutcome.Skipped -> {
          SpendEventStore.logDebug(context.applicationContext, "SMS", sender, outcome.reason)
        }
      }
    }
  }
}
`;

const REACT_MODULE_KT = `package ${KOTLIN_PACKAGE}

import android.Manifest
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.provider.Settings
import android.provider.Telephony
import androidx.core.content.ContextCompat
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule

class BuzzitSpendModule(private val reactCtx: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactCtx) {

  override fun getName(): String = "BuzzitSpendListener"

  override fun initialize() {
    super.initialize()
    SpendEventStore.setLiveListener { payload ->
      if (reactCtx.hasActiveReactInstance()) {
        reactCtx
          .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
          .emit("onSpendDetected", payload)
      }
    }
  }

  override fun invalidate() {
    SpendEventStore.setLiveListener(null)
    super.invalidate()
  }

  @ReactMethod
  fun addListener(eventName: String) {
    // Required for NativeEventEmitter
  }

  @ReactMethod
  fun removeListeners(count: Int) {
    // Required for NativeEventEmitter
  }

  @ReactMethod
  fun isNotificationAccessEnabled(promise: Promise) {
    val enabledListeners = Settings.Secure.getString(
      reactCtx.contentResolver,
      "enabled_notification_listeners"
    )
    if (enabledListeners.isNullOrEmpty()) {
      promise.resolve(false)
      return
    }
    val expected = ComponentName(reactCtx, BuzzitNotificationListenerService::class.java)
    val enabled = enabledListeners.split(":").any { raw ->
      ComponentName.unflattenFromString(raw) == expected
    }
    promise.resolve(enabled)
  }

  @ReactMethod
  fun openNotificationAccessSettings(promise: Promise) {
    try {
      val intent = Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS).apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      reactCtx.startActivity(intent)
      promise.resolve(true)
    } catch (e: Exception) {
      promise.resolve(false)
    }
  }

  @ReactMethod
  fun openAppInfoSettings(promise: Promise) {
    try {
      val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
        data = Uri.parse("package:\${reactCtx.packageName}")
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      reactCtx.startActivity(intent)
      promise.resolve(true)
    } catch (e: Exception) {
      promise.resolve(false)
    }
  }

  @ReactMethod
  fun isSmsPermissionGranted(promise: Promise) {
    val hasReceive = ContextCompat.checkSelfPermission(
      reactCtx,
      Manifest.permission.RECEIVE_SMS
    ) == PackageManager.PERMISSION_GRANTED
    val hasRead = ContextCompat.checkSelfPermission(
      reactCtx,
      Manifest.permission.READ_SMS
    ) == PackageManager.PERMISSION_GRANTED
    promise.resolve(hasReceive && hasRead)
  }

  @ReactMethod
  fun scanRecentSms(hoursBack: Int, promise: Promise) {
    val hasRead = ContextCompat.checkSelfPermission(
      reactCtx,
      Manifest.permission.READ_SMS
    ) == PackageManager.PERMISSION_GRANTED
    if (!hasRead) {
      promise.resolve(0)
      return
    }

    val prefs = reactCtx.applicationContext.getSharedPreferences(
      "buzzit_spend_listener_prefs",
      Context.MODE_PRIVATE
    )
    val installTs = runCatching {
      reactCtx.packageManager.getPackageInfo(reactCtx.packageName, 0).firstInstallTime
    }.getOrDefault(System.currentTimeMillis() - 3_600_000L)
    val lastScanTs = prefs.getLong("last_sms_scan_ts", installTs)
    val cutoff = maxOf(
      System.currentTimeMillis() - (hoursBack.coerceIn(1, 168) * 3_600_000L),
      lastScanTs
    )

    var detectedCount = 0
    var newestTs = lastScanTs
    val projection = arrayOf(
      Telephony.Sms.ADDRESS,
      Telephony.Sms.BODY,
      Telephony.Sms.DATE
    )

    reactCtx.contentResolver.query(
      Telephony.Sms.Inbox.CONTENT_URI,
      projection,
      "\${Telephony.Sms.DATE} > ?",
      arrayOf(cutoff.toString()),
      "\${Telephony.Sms.DATE} ASC"
    )?.use { cursor ->
      val addrIdx = cursor.getColumnIndex(Telephony.Sms.ADDRESS)
      val bodyIdx = cursor.getColumnIndex(Telephony.Sms.BODY)
      val dateIdx = cursor.getColumnIndex(Telephony.Sms.DATE)
      while (cursor.moveToNext()) {
        val sender = if (addrIdx >= 0) cursor.getString(addrIdx) ?: "SMS" else "SMS"
        val body = if (bodyIdx >= 0) cursor.getString(bodyIdx) ?: "" else ""
        val date = if (dateIdx >= 0) cursor.getLong(dateIdx) else System.currentTimeMillis()
        if (date > newestTs) newestTs = date

        when (val outcome = SpendParser.parseSms(sender, body, date)) {
          is ParseOutcome.Matched -> {
            if (SpendEventStore.recordSpend(reactCtx, outcome.spend, "SMS_SYNC")) {
              detectedCount++
            }
          }
          is ParseOutcome.Skipped -> {}
        }
      }
    }

    if (newestTs > lastScanTs) {
      prefs.edit().putLong("last_sms_scan_ts", newestTs).apply()
    }
    promise.resolve(detectedCount)
  }

  @ReactMethod
  fun drainPendingSpends(promise: Promise) {
    val list = SpendEventStore.drainPending(reactCtx)
    val arr = Arguments.createArray()
    for (obj in list) {
      val map = Arguments.createMap().apply {
        putDouble("amount", obj.optDouble("amount", 0.0))
        putString("merchant", obj.optString("merchant", "UPI Spend"))
        putString("referenceId", obj.optString("referenceId", ""))
        putString("packageName", obj.optString("packageName", ""))
        putDouble("timestamp", obj.optDouble("timestamp", System.currentTimeMillis().toDouble()))
      }
      arr.pushMap(map)
    }
    promise.resolve(arr)
  }

  @ReactMethod
  fun getRecentDebugLogs(promise: Promise) {
    val list = SpendEventStore.getDebugLogs(reactCtx)
    val arr = Arguments.createArray()
    for (obj in list) {
      val map = Arguments.createMap().apply {
        putDouble("ts", obj.optDouble("ts", 0.0))
        putString("source", obj.optString("source", ""))
        putString("label", obj.optString("label", ""))
        putString("status", obj.optString("status", ""))
      }
      arr.pushMap(map)
    }
    promise.resolve(arr)
  }

  @ReactMethod
  fun clearDebugLogs(promise: Promise) {
    SpendEventStore.clearDebugLogs(reactCtx)
    promise.resolve(true)
  }
}
`;

const REACT_PACKAGE_KT = `package ${KOTLIN_PACKAGE}

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class BuzzitSpendPackage : ReactPackage {
  override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> =
    listOf(BuzzitSpendModule(reactContext))

  override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> =
    emptyList()
}
`;

function withBuzzitSpendNative(config) {
  config = withAndroidManifest(config, (mod) => {
    const manifest = mod.modResults.manifest;
    const app = manifest.application?.[0];
    if (!app) return mod;

    app.service = app.service || [];
    const serviceName = `${KOTLIN_PACKAGE}.BuzzitNotificationListenerService`;
    if (!app.service.some((s) => s.$?.['android:name'] === serviceName)) {
      app.service.push({
        $: {
          'android:name': serviceName,
          'android:label': 'Buzzit Auto Round-Up Listener',
          'android:permission': 'android.permission.BIND_NOTIFICATION_LISTENER_SERVICE',
          'android:exported': 'true',
        },
        'intent-filter': [
          {
            action: [{ $: { 'android:name': 'android.service.notification.NotificationListenerService' } }],
          },
        ],
      });
    }

    app.receiver = app.receiver || [];
    const receiverName = `${KOTLIN_PACKAGE}.BuzzitSmsReceiver`;
    if (!app.receiver.some((r) => r.$?.['android:name'] === receiverName)) {
      app.receiver.push({
        $: {
          'android:name': receiverName,
          'android:permission': 'android.permission.BROADCAST_SMS',
          'android:exported': 'true',
        },
        'intent-filter': [
          {
            $: { 'android:priority': '999' },
            action: [{ $: { 'android:name': 'android.provider.Telephony.SMS_RECEIVED' } }],
          },
        ],
      });
    }

    return mod;
  });

  config = withMainApplication(config, (mod) => {
    let contents = mod.modResults.contents;
    const importLine = `import ${KOTLIN_PACKAGE}.BuzzitSpendPackage`;
    if (!contents.includes(importLine)) {
      contents = contents.replace(
        'import expo.modules.ExpoReactHostFactory',
        `import expo.modules.ExpoReactHostFactory\n${importLine}`
      );
    }
    if (!contents.includes('add(BuzzitSpendPackage())')) {
      contents = contents.replace(
        '// add(MyReactNativePackage())',
        '// add(MyReactNativePackage())\n          add(BuzzitSpendPackage())'
      );
    }
    mod.modResults.contents = contents;
    return mod;
  });

  config = withGradleProperties(config, (mod) => {
    const props = mod.modResults;
    const idx = props.findIndex(
      (p) => p.type === 'property' && p.key === 'android.enableMinifyInReleaseBuilds'
    );
    if (idx >= 0) {
      props[idx].value = 'false';
    } else {
      props.push({ type: 'property', key: 'android.enableMinifyInReleaseBuilds', value: 'false' });
    }
    return mod;
  });

  config = withDangerousMod(config, [
    'android',
    async (mod) => {
      const androidRoot = mod.modRequest.platformProjectRoot;
      const pkgDir = path.join(
        androidRoot,
        'app',
        'src',
        'main',
        'java',
        ...KOTLIN_PACKAGE.split('.')
      );
      fs.mkdirSync(pkgDir, { recursive: true });

      const files = {
        'SpendParser.kt': SPEND_PARSER_KT,
        'SpendEventStore.kt': SPEND_EVENT_STORE_KT,
        'BuzzitNotificationListenerService.kt': NOTIF_SERVICE_KT,
        'BuzzitSmsReceiver.kt': SMS_RECEIVER_KT,
        'BuzzitSpendModule.kt': REACT_MODULE_KT,
        'BuzzitSpendPackage.kt': REACT_PACKAGE_KT,
      };
      for (const [name, source] of Object.entries(files)) {
        fs.writeFileSync(path.join(pkgDir, name), source, 'utf8');
      }

      const proguardPath = path.join(androidRoot, 'app', 'proguard-rules.pro');
      if (fs.existsSync(proguardPath)) {
        let rules = fs.readFileSync(proguardPath, 'utf8');
        const keepRule = `-keep class ${KOTLIN_PACKAGE}.** { *; }`;
        if (!rules.includes(keepRule)) {
          rules += `\n${keepRule}\n`;
          fs.writeFileSync(proguardPath, rules, 'utf8');
        }
      }
      return mod;
    },
  ]);

  return config;
}

module.exports = withBuzzitSpendNative;
