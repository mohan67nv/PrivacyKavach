import 'package:freezed_annotation/freezed_annotation.dart';

part 'pii_document.freezed.dart';
part 'pii_document.g.dart';

/// PII document (inventory item) model
@freezed
class PIIDocument with _$PIIDocument {
  const factory PIIDocument({
    required String id,
    required String tenantId,
    required String uploadedBy,
    required String documentType,
    required String fileSource,
    String? originalFilename,
    int? fileSizeBytes,
    required String fileHashSha256,
    required String s3Key,
    String? encryptionIv,
    double? aiConfidence,
    String? aiModelVersion,
    @Default(1) int piiCount,
    String? detectedColumn,
    @Default('pending') String consentStatus,
    DateTime? consentRequestedAt,
    DateTime? consentRespondedAt,
    String? dataPrincipalPhone,
    @Default(true) bool isVaulted,
    @Default(false) bool isLocalDeleted,
    DateTime? localDeletedAt,
    DateTime? retentionUntil,
    DateTime? deletedAt,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) = _PIIDocument;

  factory PIIDocument.fromJson(Map<String, dynamic> json) =>
      _$PIIDocumentFromJson(json);
}

/// PII document extensions
extension PIIDocumentExtensions on PIIDocument {
  bool get isPending => consentStatus == 'pending';
  bool get isGranted => consentStatus == 'granted';
  bool get isDenied => consentStatus == 'denied';
  bool get isExpired => consentStatus == 'expired';
  bool get isRevoked => consentStatus == 'revoked';
  bool get isDeleted => deletedAt != null;

  /// Get display name for document type
  String get documentTypeDisplayName {
    const names = {
      'aadhaar': 'Aadhaar Card',
      'pan': 'PAN Card',
      'passport': 'Passport',
      'voter_id': 'Voter ID',
      'driving_license': 'Driving License',
      'bank_statement': 'Bank Statement',
      'medical_report': 'Medical Report',
      'insurance_card': 'Insurance Card',
      'student_id': 'Student ID',
      'biodata': 'Biodata',
      'address_proof': 'Address Proof',
      'income_proof': 'Income Proof',
      'phone_number': 'Phone Number',
      'email_address': 'Email Address',
      'bulk_pii_list': 'Bulk PII List',
      'other': 'Other',
    };
    return names[documentType] ?? 'Unknown';
  }

  /// Get display name for file source
  String get fileSourceDisplayName {
    const names = {
      'whatsapp': 'WhatsApp',
      'whatsapp_business': 'WhatsApp Business',
      'whatsapp_documents': 'WhatsApp Docs',
      'camera': 'Camera',
      'screenshots': 'Screenshots',
      'gallery': 'Gallery',
      'downloads': 'Downloads',
      'email_attachment': 'Email',
      'manual_upload': 'Manual Upload',
    };
    return names[fileSource] ?? 'Unknown';
  }

  /// Get icon for document type
  String get documentTypeIcon {
    const icons = {
      'aadhaar': '🪪',
      'pan': '💳',
      'passport': '📕',
      'voter_id': '🗳️',
      'driving_license': '🚗',
      'bank_statement': '🏦',
      'medical_report': '🏥',
      'insurance_card': '🏥',
      'student_id': '🎓',
      'biodata': '📋',
      'address_proof': '🏠',
      'income_proof': '💰',
      'phone_number': '📱',
      'email_address': '📧',
      'bulk_pii_list': '📊',
      'other': '📄',
    };
    return icons[documentType] ?? '📄';
  }

  /// Get file size in human-readable format
  String get fileSizeFormatted {
    if (fileSizeBytes == null) return 'Unknown';
    if (fileSizeBytes! < 1024) return '${fileSizeBytes}B';
    if (fileSizeBytes! < 1024 * 1024) {
      return '${(fileSizeBytes! / 1024).toStringAsFixed(1)}KB';
    }
    return '${(fileSizeBytes! / (1024 * 1024)).toStringAsFixed(1)}MB';
  }
}
