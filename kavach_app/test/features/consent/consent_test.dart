import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/features/consent/consent_model.dart';

void main() {
  group('Capture Channels', () {
    test('6 capture channels', () {
      expect(ConsentCaptureChannel.values.length, 6);
    });

    test('includes mobile, web, whatsapp, webhook, bulk, offline', () {
      expect(ConsentCaptureChannel.values,
          contains(ConsentCaptureChannel.mobileApp));
      expect(ConsentCaptureChannel.values,
          contains(ConsentCaptureChannel.webPortal));
      expect(ConsentCaptureChannel.values,
          contains(ConsentCaptureChannel.whatsapp));
      expect(ConsentCaptureChannel.values,
          contains(ConsentCaptureChannel.webhook));
      expect(ConsentCaptureChannel.values,
          contains(ConsentCaptureChannel.bulkImport));
      expect(ConsentCaptureChannel.values,
          contains(ConsentCaptureChannel.offline));
    });
  });

  group('Consent Notices', () {
    test('4 notice statuses', () {
      expect(ConsentNoticeStatus.values.length, 4);
    });

    test('draft first, archived last', () {
      expect(ConsentNoticeStatus.values.first, ConsentNoticeStatus.draft);
      expect(ConsentNoticeStatus.values.last, ConsentNoticeStatus.archived);
    });

    test('10 supported locales', () {
      expect(kConsentNoticeLocales.length, 10);
    });

    test('includes en and hi', () {
      expect(kConsentNoticeLocales, contains('en'));
      expect(kConsentNoticeLocales, contains('hi'));
    });

    test('ConsentNotice has version', () {
      const notice = ConsentNotice(
        id: 'n1',
        workspaceId: 'w1',
        purposeCode: 'ONBOARDING_KYC',
        version: 2,
        status: ConsentNoticeStatus.published,
        title: 'KYC Consent',
      );
      expect(notice.version, 2);
      expect(notice.defaultLocale, 'en');
    });

    test('ConsentNoticeTranslation has body and summary', () {
      const t = ConsentNoticeTranslation(
        noticeId: 'n1',
        locale: 'hi',
        title: 'सहमति',
        body: 'यह सहमति है',
        summary: 'सारांश',
      );
      expect(t.locale, 'hi');
      expect(t.body, isNotEmpty);
    });
  });

  group('Guardian / Minor', () {
    test('4 age verification methods', () {
      expect(AgeVerificationMethod.values.length, 4);
    });

    test('includes all methods', () {
      expect(AgeVerificationMethod.values,
          contains(AgeVerificationMethod.selfDeclaration));
      expect(AgeVerificationMethod.values,
          contains(AgeVerificationMethod.documentUpload));
      expect(AgeVerificationMethod.values,
          contains(AgeVerificationMethod.guardianAttestation));
      expect(AgeVerificationMethod.values,
          contains(AgeVerificationMethod.digitalLocker));
    });

    test('minor age threshold is 18', () {
      expect(kMinorAgeThreshold, 18);
    });

    test('GuardianConsent defaults to not verified', () {
      const gc = GuardianConsent(
        consentId: 'c1',
        guardianSubjectRef: 'g-ref',
        minorSubjectRef: 'm-ref',
        verificationMethod: AgeVerificationMethod.selfDeclaration,
      );
      expect(gc.verified, false);
      expect(gc.verifiedAt, isNull);
    });
  });

  group('Bulk Consent', () {
    test('8 bulk statuses', () {
      expect(BulkConsentStatus.values.length, 8);
    });

    test('3 formats', () {
      expect(BulkConsentFormat.values.length, 3);
    });

    test('includes csv, xlsx, json', () {
      expect(BulkConsentFormat.values, contains(BulkConsentFormat.csv));
      expect(BulkConsentFormat.values, contains(BulkConsentFormat.xlsx));
      expect(BulkConsentFormat.values, contains(BulkConsentFormat.json));
    });

    test('BulkConsentJob tracks progress', () {
      const job = BulkConsentJob(
        id: 'bj1',
        workspaceId: 'w1',
        purposeCode: 'KYC',
        noticeId: 'n1',
        status: BulkConsentStatus.processing,
        totalRecords: 100,
        processedRecords: 50,
        failedRecords: 2,
      );
      expect(job.progressPercent, 0.5);
      expect(job.isComplete, false);
    });

    test('completed job isComplete', () {
      const job = BulkConsentJob(
        id: 'bj2',
        workspaceId: 'w1',
        purposeCode: 'KYC',
        noticeId: 'n1',
        status: BulkConsentStatus.completed,
        totalRecords: 100,
        processedRecords: 100,
      );
      expect(job.isComplete, true);
    });

    test('zero total has zero progress', () {
      const job = BulkConsentJob(
        id: 'bj3',
        workspaceId: 'w1',
        purposeCode: 'KYC',
        noticeId: 'n1',
        status: BulkConsentStatus.draft,
      );
      expect(job.progressPercent, 0);
    });
  });

  group('Consent Actions', () {
    test('13 actions', () {
      expect(ConsentAction.values.length, 13);
    });

    test('includes request/grant/deny/renew/withdraw', () {
      expect(ConsentAction.values, contains(ConsentAction.requested));
      expect(ConsentAction.values, contains(ConsentAction.granted));
      expect(ConsentAction.values, contains(ConsentAction.denied));
      expect(ConsentAction.values, contains(ConsentAction.renewed));
      expect(ConsentAction.values, contains(ConsentAction.withdrawn));
    });

    test('includes bulk/webhook/guardian actions', () {
      expect(ConsentAction.values, contains(ConsentAction.bulkImported));
      expect(ConsentAction.values, contains(ConsentAction.webhookReceived));
      expect(ConsentAction.values, contains(ConsentAction.guardianVerified));
      expect(ConsentAction.values, contains(ConsentAction.guardianRejected));
    });
  });

  group('Webhook Verification', () {
    test('4 verification statuses', () {
      expect(WebhookVerificationStatus.values.length, 4);
    });

    test('WebhookConsentPayload has evidence hash', () {
      const p = WebhookConsentPayload(
        subjectRef: 'sub',
        purposeCode: 'KYC',
        decision: 'grant',
        noticeVersion: 1,
        evidenceHash: 'sha256:abc',
        timestamp: '2026-07-13T00:00:00Z',
      );
      expect(p.evidenceHash, isNotEmpty);
    });
  });

  group('Consent Center Sections', () {
    test('8 sections', () {
      expect(ConsentCenterSection.values.length, 8);
    });

    test('includes all sections', () {
      expect(ConsentCenterSection.values,
          contains(ConsentCenterSection.activeConsents));
      expect(ConsentCenterSection.values,
          contains(ConsentCenterSection.pendingRequests));
      expect(ConsentCenterSection.values,
          contains(ConsentCenterSection.history));
      expect(ConsentCenterSection.values,
          contains(ConsentCenterSection.notices));
      expect(ConsentCenterSection.values,
          contains(ConsentCenterSection.bulkOperations));
      expect(ConsentCenterSection.values,
          contains(ConsentCenterSection.guardianConsents));
      expect(ConsentCenterSection.values,
          contains(ConsentCenterSection.analytics));
      expect(ConsentCenterSection.values,
          contains(ConsentCenterSection.settings));
    });
  });

  group('Consent Timeline', () {
    test('entry has action and status transition', () {
      const entry = ConsentTimelineEntry(
        id: 'te1',
        consentId: 'c1',
        action: ConsentAction.granted,
        fromStatus: 'requested',
        toStatus: 'active',
        captureChannel: ConsentCaptureChannel.mobileApp,
        actorRef: 'user-ref',
        occurredAt: '2026-07-13T00:00:00Z',
      );
      expect(entry.action, ConsentAction.granted);
      expect(entry.fromStatus, 'requested');
      expect(entry.toStatus, 'active');
    });
  });
}
