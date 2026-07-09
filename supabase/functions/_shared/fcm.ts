/**
 * Shared FCM (legacy HTTP API) sender. Previously duplicated inline in
 * initiate-push-login, generate-upload-link, and remote-wipe with three
 * slightly different signatures -- this is the merged, single version,
 * kept as close as possible to initiate-push-login's (the most complete:
 * android/apns priority tuning) so none of the three callers' existing
 * behavior changes.
 *
 * Still the legacy `fcm.googleapis.com/fcm/send` API (keyed by
 * FCM_SERVER_KEY), not FCM HTTP v1 -- migrating the wire protocol itself
 * is out of scope here, this is a dedup, not a rewrite.
 */

export interface FCMPayload {
  title: string;
  body: string;
  [key: string]: string;
}

export interface FCMResult {
  success: boolean;
  error?: string;
}

export async function sendFCMNotification(
  fcmToken: string,
  data: FCMPayload,
  options?: { androidChannelId?: string }
): Promise<FCMResult> {
  const fcmServerKey = Deno.env.get('FCM_SERVER_KEY');
  if (!fcmServerKey) {
    console.error('FCM_SERVER_KEY not configured');
    return { success: false, error: 'FCM_SERVER_KEY not configured' };
  }

  try {
    const response = await fetch('https://fcm.googleapis.com/fcm/send', {
      method: 'POST',
      headers: { 'Authorization': `key=${fcmServerKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: fcmToken,
        priority: 'high',
        data,
        notification: {
          title: data.title,
          body: data.body,
          sound: 'default',
          click_action: 'FLUTTER_NOTIFICATION_CLICK',
          android_channel_id: options?.androidChannelId ?? 'kavach_default',
        },
        android: { priority: 'high', ttl: '90s' },
        apns: {
          headers: { 'apns-priority': '10', 'apns-expiration': '90' },
          payload: { aps: { 'content-available': 1, 'interruption-level': 'time-sensitive' } },
        },
      }),
    });
    const result = await response.json();
    if (result.success !== 1) {
      return { success: false, error: JSON.stringify(result.results ?? result) };
    }
    return { success: true };
  } catch (error) {
    console.error('FCM request failed:', error);
    return { success: false, error: String(error) };
  }
}
