// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'pii_document.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

T _$identity<T>(T value) => value;

final _privateConstructorUsedError = UnsupportedError(
    'It seems like you constructed your class using `MyClass._()`. This constructor is only meant to be used by freezed and you are not supposed to need it nor use it.\nPlease check the documentation here for more information: https://github.com/rrousselGit/freezed#adding-getters-and-methods-to-our-models');

PIIDocument _$PIIDocumentFromJson(Map<String, dynamic> json) {
  return _PIIDocument.fromJson(json);
}

/// @nodoc
mixin _$PIIDocument {
  String get id => throw _privateConstructorUsedError;
  String get tenantId => throw _privateConstructorUsedError;
  String get uploadedBy => throw _privateConstructorUsedError;
  String get documentType => throw _privateConstructorUsedError;
  String get fileSource => throw _privateConstructorUsedError;
  String? get originalFilename => throw _privateConstructorUsedError;
  int? get fileSizeBytes => throw _privateConstructorUsedError;
  String get fileHashSha256 => throw _privateConstructorUsedError;
  String get s3Key => throw _privateConstructorUsedError;
  String? get encryptionIv => throw _privateConstructorUsedError;
  double? get aiConfidence => throw _privateConstructorUsedError;
  String? get aiModelVersion => throw _privateConstructorUsedError;
  int get piiCount => throw _privateConstructorUsedError;
  String? get detectedColumn => throw _privateConstructorUsedError;
  String get consentStatus => throw _privateConstructorUsedError;
  DateTime? get consentRequestedAt => throw _privateConstructorUsedError;
  DateTime? get consentRespondedAt => throw _privateConstructorUsedError;
  String? get dataPrincipalPhone => throw _privateConstructorUsedError;
  bool get isVaulted => throw _privateConstructorUsedError;
  bool get isLocalDeleted => throw _privateConstructorUsedError;
  DateTime? get localDeletedAt => throw _privateConstructorUsedError;
  DateTime? get retentionUntil => throw _privateConstructorUsedError;
  DateTime? get deletedAt => throw _privateConstructorUsedError;
  DateTime? get createdAt => throw _privateConstructorUsedError;
  DateTime? get updatedAt => throw _privateConstructorUsedError;

  Map<String, dynamic> toJson() => throw _privateConstructorUsedError;
  @JsonKey(ignore: true)
  $PIIDocumentCopyWith<PIIDocument> get copyWith =>
      throw _privateConstructorUsedError;
}

/// @nodoc
abstract class $PIIDocumentCopyWith<$Res> {
  factory $PIIDocumentCopyWith(
          PIIDocument value, $Res Function(PIIDocument) then) =
      _$PIIDocumentCopyWithImpl<$Res, PIIDocument>;
  @useResult
  $Res call(
      {String id,
      String tenantId,
      String uploadedBy,
      String documentType,
      String fileSource,
      String? originalFilename,
      int? fileSizeBytes,
      String fileHashSha256,
      String s3Key,
      String? encryptionIv,
      double? aiConfidence,
      String? aiModelVersion,
      int piiCount,
      String? detectedColumn,
      String consentStatus,
      DateTime? consentRequestedAt,
      DateTime? consentRespondedAt,
      String? dataPrincipalPhone,
      bool isVaulted,
      bool isLocalDeleted,
      DateTime? localDeletedAt,
      DateTime? retentionUntil,
      DateTime? deletedAt,
      DateTime? createdAt,
      DateTime? updatedAt});
}

/// @nodoc
class _$PIIDocumentCopyWithImpl<$Res, $Val extends PIIDocument>
    implements $PIIDocumentCopyWith<$Res> {
  _$PIIDocumentCopyWithImpl(this._value, this._then);

  // ignore: unused_field
  final $Val _value;
  // ignore: unused_field
  final $Res Function($Val) _then;

  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? id = null,
    Object? tenantId = null,
    Object? uploadedBy = null,
    Object? documentType = null,
    Object? fileSource = null,
    Object? originalFilename = freezed,
    Object? fileSizeBytes = freezed,
    Object? fileHashSha256 = null,
    Object? s3Key = null,
    Object? encryptionIv = freezed,
    Object? aiConfidence = freezed,
    Object? aiModelVersion = freezed,
    Object? piiCount = null,
    Object? detectedColumn = freezed,
    Object? consentStatus = null,
    Object? consentRequestedAt = freezed,
    Object? consentRespondedAt = freezed,
    Object? dataPrincipalPhone = freezed,
    Object? isVaulted = null,
    Object? isLocalDeleted = null,
    Object? localDeletedAt = freezed,
    Object? retentionUntil = freezed,
    Object? deletedAt = freezed,
    Object? createdAt = freezed,
    Object? updatedAt = freezed,
  }) {
    return _then(_value.copyWith(
      id: null == id
          ? _value.id
          : id // ignore: cast_nullable_to_non_nullable
              as String,
      tenantId: null == tenantId
          ? _value.tenantId
          : tenantId // ignore: cast_nullable_to_non_nullable
              as String,
      uploadedBy: null == uploadedBy
          ? _value.uploadedBy
          : uploadedBy // ignore: cast_nullable_to_non_nullable
              as String,
      documentType: null == documentType
          ? _value.documentType
          : documentType // ignore: cast_nullable_to_non_nullable
              as String,
      fileSource: null == fileSource
          ? _value.fileSource
          : fileSource // ignore: cast_nullable_to_non_nullable
              as String,
      originalFilename: freezed == originalFilename
          ? _value.originalFilename
          : originalFilename // ignore: cast_nullable_to_non_nullable
              as String?,
      fileSizeBytes: freezed == fileSizeBytes
          ? _value.fileSizeBytes
          : fileSizeBytes // ignore: cast_nullable_to_non_nullable
              as int?,
      fileHashSha256: null == fileHashSha256
          ? _value.fileHashSha256
          : fileHashSha256 // ignore: cast_nullable_to_non_nullable
              as String,
      s3Key: null == s3Key
          ? _value.s3Key
          : s3Key // ignore: cast_nullable_to_non_nullable
              as String,
      encryptionIv: freezed == encryptionIv
          ? _value.encryptionIv
          : encryptionIv // ignore: cast_nullable_to_non_nullable
              as String?,
      aiConfidence: freezed == aiConfidence
          ? _value.aiConfidence
          : aiConfidence // ignore: cast_nullable_to_non_nullable
              as double?,
      aiModelVersion: freezed == aiModelVersion
          ? _value.aiModelVersion
          : aiModelVersion // ignore: cast_nullable_to_non_nullable
              as String?,
      piiCount: null == piiCount
          ? _value.piiCount
          : piiCount // ignore: cast_nullable_to_non_nullable
              as int,
      detectedColumn: freezed == detectedColumn
          ? _value.detectedColumn
          : detectedColumn // ignore: cast_nullable_to_non_nullable
              as String?,
      consentStatus: null == consentStatus
          ? _value.consentStatus
          : consentStatus // ignore: cast_nullable_to_non_nullable
              as String,
      consentRequestedAt: freezed == consentRequestedAt
          ? _value.consentRequestedAt
          : consentRequestedAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
      consentRespondedAt: freezed == consentRespondedAt
          ? _value.consentRespondedAt
          : consentRespondedAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
      dataPrincipalPhone: freezed == dataPrincipalPhone
          ? _value.dataPrincipalPhone
          : dataPrincipalPhone // ignore: cast_nullable_to_non_nullable
              as String?,
      isVaulted: null == isVaulted
          ? _value.isVaulted
          : isVaulted // ignore: cast_nullable_to_non_nullable
              as bool,
      isLocalDeleted: null == isLocalDeleted
          ? _value.isLocalDeleted
          : isLocalDeleted // ignore: cast_nullable_to_non_nullable
              as bool,
      localDeletedAt: freezed == localDeletedAt
          ? _value.localDeletedAt
          : localDeletedAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
      retentionUntil: freezed == retentionUntil
          ? _value.retentionUntil
          : retentionUntil // ignore: cast_nullable_to_non_nullable
              as DateTime?,
      deletedAt: freezed == deletedAt
          ? _value.deletedAt
          : deletedAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
      createdAt: freezed == createdAt
          ? _value.createdAt
          : createdAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
      updatedAt: freezed == updatedAt
          ? _value.updatedAt
          : updatedAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
    ) as $Val);
  }
}

/// @nodoc
abstract class _$$PIIDocumentImplCopyWith<$Res>
    implements $PIIDocumentCopyWith<$Res> {
  factory _$$PIIDocumentImplCopyWith(
          _$PIIDocumentImpl value, $Res Function(_$PIIDocumentImpl) then) =
      __$$PIIDocumentImplCopyWithImpl<$Res>;
  @override
  @useResult
  $Res call(
      {String id,
      String tenantId,
      String uploadedBy,
      String documentType,
      String fileSource,
      String? originalFilename,
      int? fileSizeBytes,
      String fileHashSha256,
      String s3Key,
      String? encryptionIv,
      double? aiConfidence,
      String? aiModelVersion,
      int piiCount,
      String? detectedColumn,
      String consentStatus,
      DateTime? consentRequestedAt,
      DateTime? consentRespondedAt,
      String? dataPrincipalPhone,
      bool isVaulted,
      bool isLocalDeleted,
      DateTime? localDeletedAt,
      DateTime? retentionUntil,
      DateTime? deletedAt,
      DateTime? createdAt,
      DateTime? updatedAt});
}

/// @nodoc
class __$$PIIDocumentImplCopyWithImpl<$Res>
    extends _$PIIDocumentCopyWithImpl<$Res, _$PIIDocumentImpl>
    implements _$$PIIDocumentImplCopyWith<$Res> {
  __$$PIIDocumentImplCopyWithImpl(
      _$PIIDocumentImpl _value, $Res Function(_$PIIDocumentImpl) _then)
      : super(_value, _then);

  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? id = null,
    Object? tenantId = null,
    Object? uploadedBy = null,
    Object? documentType = null,
    Object? fileSource = null,
    Object? originalFilename = freezed,
    Object? fileSizeBytes = freezed,
    Object? fileHashSha256 = null,
    Object? s3Key = null,
    Object? encryptionIv = freezed,
    Object? aiConfidence = freezed,
    Object? aiModelVersion = freezed,
    Object? piiCount = null,
    Object? detectedColumn = freezed,
    Object? consentStatus = null,
    Object? consentRequestedAt = freezed,
    Object? consentRespondedAt = freezed,
    Object? dataPrincipalPhone = freezed,
    Object? isVaulted = null,
    Object? isLocalDeleted = null,
    Object? localDeletedAt = freezed,
    Object? retentionUntil = freezed,
    Object? deletedAt = freezed,
    Object? createdAt = freezed,
    Object? updatedAt = freezed,
  }) {
    return _then(_$PIIDocumentImpl(
      id: null == id
          ? _value.id
          : id // ignore: cast_nullable_to_non_nullable
              as String,
      tenantId: null == tenantId
          ? _value.tenantId
          : tenantId // ignore: cast_nullable_to_non_nullable
              as String,
      uploadedBy: null == uploadedBy
          ? _value.uploadedBy
          : uploadedBy // ignore: cast_nullable_to_non_nullable
              as String,
      documentType: null == documentType
          ? _value.documentType
          : documentType // ignore: cast_nullable_to_non_nullable
              as String,
      fileSource: null == fileSource
          ? _value.fileSource
          : fileSource // ignore: cast_nullable_to_non_nullable
              as String,
      originalFilename: freezed == originalFilename
          ? _value.originalFilename
          : originalFilename // ignore: cast_nullable_to_non_nullable
              as String?,
      fileSizeBytes: freezed == fileSizeBytes
          ? _value.fileSizeBytes
          : fileSizeBytes // ignore: cast_nullable_to_non_nullable
              as int?,
      fileHashSha256: null == fileHashSha256
          ? _value.fileHashSha256
          : fileHashSha256 // ignore: cast_nullable_to_non_nullable
              as String,
      s3Key: null == s3Key
          ? _value.s3Key
          : s3Key // ignore: cast_nullable_to_non_nullable
              as String,
      encryptionIv: freezed == encryptionIv
          ? _value.encryptionIv
          : encryptionIv // ignore: cast_nullable_to_non_nullable
              as String?,
      aiConfidence: freezed == aiConfidence
          ? _value.aiConfidence
          : aiConfidence // ignore: cast_nullable_to_non_nullable
              as double?,
      aiModelVersion: freezed == aiModelVersion
          ? _value.aiModelVersion
          : aiModelVersion // ignore: cast_nullable_to_non_nullable
              as String?,
      piiCount: null == piiCount
          ? _value.piiCount
          : piiCount // ignore: cast_nullable_to_non_nullable
              as int,
      detectedColumn: freezed == detectedColumn
          ? _value.detectedColumn
          : detectedColumn // ignore: cast_nullable_to_non_nullable
              as String?,
      consentStatus: null == consentStatus
          ? _value.consentStatus
          : consentStatus // ignore: cast_nullable_to_non_nullable
              as String,
      consentRequestedAt: freezed == consentRequestedAt
          ? _value.consentRequestedAt
          : consentRequestedAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
      consentRespondedAt: freezed == consentRespondedAt
          ? _value.consentRespondedAt
          : consentRespondedAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
      dataPrincipalPhone: freezed == dataPrincipalPhone
          ? _value.dataPrincipalPhone
          : dataPrincipalPhone // ignore: cast_nullable_to_non_nullable
              as String?,
      isVaulted: null == isVaulted
          ? _value.isVaulted
          : isVaulted // ignore: cast_nullable_to_non_nullable
              as bool,
      isLocalDeleted: null == isLocalDeleted
          ? _value.isLocalDeleted
          : isLocalDeleted // ignore: cast_nullable_to_non_nullable
              as bool,
      localDeletedAt: freezed == localDeletedAt
          ? _value.localDeletedAt
          : localDeletedAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
      retentionUntil: freezed == retentionUntil
          ? _value.retentionUntil
          : retentionUntil // ignore: cast_nullable_to_non_nullable
              as DateTime?,
      deletedAt: freezed == deletedAt
          ? _value.deletedAt
          : deletedAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
      createdAt: freezed == createdAt
          ? _value.createdAt
          : createdAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
      updatedAt: freezed == updatedAt
          ? _value.updatedAt
          : updatedAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
    ));
  }
}

/// @nodoc
@JsonSerializable()
class _$PIIDocumentImpl implements _PIIDocument {
  const _$PIIDocumentImpl(
      {required this.id,
      required this.tenantId,
      required this.uploadedBy,
      required this.documentType,
      required this.fileSource,
      this.originalFilename,
      this.fileSizeBytes,
      required this.fileHashSha256,
      required this.s3Key,
      this.encryptionIv,
      this.aiConfidence,
      this.aiModelVersion,
      this.piiCount = 1,
      this.detectedColumn,
      this.consentStatus = 'pending',
      this.consentRequestedAt,
      this.consentRespondedAt,
      this.dataPrincipalPhone,
      this.isVaulted = true,
      this.isLocalDeleted = false,
      this.localDeletedAt,
      this.retentionUntil,
      this.deletedAt,
      this.createdAt,
      this.updatedAt});

  factory _$PIIDocumentImpl.fromJson(Map<String, dynamic> json) =>
      _$$PIIDocumentImplFromJson(json);

  @override
  final String id;
  @override
  final String tenantId;
  @override
  final String uploadedBy;
  @override
  final String documentType;
  @override
  final String fileSource;
  @override
  final String? originalFilename;
  @override
  final int? fileSizeBytes;
  @override
  final String fileHashSha256;
  @override
  final String s3Key;
  @override
  final String? encryptionIv;
  @override
  final double? aiConfidence;
  @override
  final String? aiModelVersion;
  @override
  @JsonKey()
  final int piiCount;
  @override
  final String? detectedColumn;
  @override
  @JsonKey()
  final String consentStatus;
  @override
  final DateTime? consentRequestedAt;
  @override
  final DateTime? consentRespondedAt;
  @override
  final String? dataPrincipalPhone;
  @override
  @JsonKey()
  final bool isVaulted;
  @override
  @JsonKey()
  final bool isLocalDeleted;
  @override
  final DateTime? localDeletedAt;
  @override
  final DateTime? retentionUntil;
  @override
  final DateTime? deletedAt;
  @override
  final DateTime? createdAt;
  @override
  final DateTime? updatedAt;

  @override
  String toString() {
    return 'PIIDocument(id: $id, tenantId: $tenantId, uploadedBy: $uploadedBy, documentType: $documentType, fileSource: $fileSource, originalFilename: $originalFilename, fileSizeBytes: $fileSizeBytes, fileHashSha256: $fileHashSha256, s3Key: $s3Key, encryptionIv: $encryptionIv, aiConfidence: $aiConfidence, aiModelVersion: $aiModelVersion, piiCount: $piiCount, detectedColumn: $detectedColumn, consentStatus: $consentStatus, consentRequestedAt: $consentRequestedAt, consentRespondedAt: $consentRespondedAt, dataPrincipalPhone: $dataPrincipalPhone, isVaulted: $isVaulted, isLocalDeleted: $isLocalDeleted, localDeletedAt: $localDeletedAt, retentionUntil: $retentionUntil, deletedAt: $deletedAt, createdAt: $createdAt, updatedAt: $updatedAt)';
  }

  @override
  bool operator ==(Object other) {
    return identical(this, other) ||
        (other.runtimeType == runtimeType &&
            other is _$PIIDocumentImpl &&
            (identical(other.id, id) || other.id == id) &&
            (identical(other.tenantId, tenantId) ||
                other.tenantId == tenantId) &&
            (identical(other.uploadedBy, uploadedBy) ||
                other.uploadedBy == uploadedBy) &&
            (identical(other.documentType, documentType) ||
                other.documentType == documentType) &&
            (identical(other.fileSource, fileSource) ||
                other.fileSource == fileSource) &&
            (identical(other.originalFilename, originalFilename) ||
                other.originalFilename == originalFilename) &&
            (identical(other.fileSizeBytes, fileSizeBytes) ||
                other.fileSizeBytes == fileSizeBytes) &&
            (identical(other.fileHashSha256, fileHashSha256) ||
                other.fileHashSha256 == fileHashSha256) &&
            (identical(other.s3Key, s3Key) || other.s3Key == s3Key) &&
            (identical(other.encryptionIv, encryptionIv) ||
                other.encryptionIv == encryptionIv) &&
            (identical(other.aiConfidence, aiConfidence) ||
                other.aiConfidence == aiConfidence) &&
            (identical(other.aiModelVersion, aiModelVersion) ||
                other.aiModelVersion == aiModelVersion) &&
            (identical(other.piiCount, piiCount) ||
                other.piiCount == piiCount) &&
            (identical(other.detectedColumn, detectedColumn) ||
                other.detectedColumn == detectedColumn) &&
            (identical(other.consentStatus, consentStatus) ||
                other.consentStatus == consentStatus) &&
            (identical(other.consentRequestedAt, consentRequestedAt) ||
                other.consentRequestedAt == consentRequestedAt) &&
            (identical(other.consentRespondedAt, consentRespondedAt) ||
                other.consentRespondedAt == consentRespondedAt) &&
            (identical(other.dataPrincipalPhone, dataPrincipalPhone) ||
                other.dataPrincipalPhone == dataPrincipalPhone) &&
            (identical(other.isVaulted, isVaulted) ||
                other.isVaulted == isVaulted) &&
            (identical(other.isLocalDeleted, isLocalDeleted) ||
                other.isLocalDeleted == isLocalDeleted) &&
            (identical(other.localDeletedAt, localDeletedAt) ||
                other.localDeletedAt == localDeletedAt) &&
            (identical(other.retentionUntil, retentionUntil) ||
                other.retentionUntil == retentionUntil) &&
            (identical(other.deletedAt, deletedAt) ||
                other.deletedAt == deletedAt) &&
            (identical(other.createdAt, createdAt) ||
                other.createdAt == createdAt) &&
            (identical(other.updatedAt, updatedAt) ||
                other.updatedAt == updatedAt));
  }

  @JsonKey(ignore: true)
  @override
  int get hashCode => Object.hashAll([
        runtimeType,
        id,
        tenantId,
        uploadedBy,
        documentType,
        fileSource,
        originalFilename,
        fileSizeBytes,
        fileHashSha256,
        s3Key,
        encryptionIv,
        aiConfidence,
        aiModelVersion,
        piiCount,
        detectedColumn,
        consentStatus,
        consentRequestedAt,
        consentRespondedAt,
        dataPrincipalPhone,
        isVaulted,
        isLocalDeleted,
        localDeletedAt,
        retentionUntil,
        deletedAt,
        createdAt,
        updatedAt
      ]);

  @JsonKey(ignore: true)
  @override
  @pragma('vm:prefer-inline')
  _$$PIIDocumentImplCopyWith<_$PIIDocumentImpl> get copyWith =>
      __$$PIIDocumentImplCopyWithImpl<_$PIIDocumentImpl>(this, _$identity);

  @override
  Map<String, dynamic> toJson() {
    return _$$PIIDocumentImplToJson(
      this,
    );
  }
}

abstract class _PIIDocument implements PIIDocument {
  const factory _PIIDocument(
      {required final String id,
      required final String tenantId,
      required final String uploadedBy,
      required final String documentType,
      required final String fileSource,
      final String? originalFilename,
      final int? fileSizeBytes,
      required final String fileHashSha256,
      required final String s3Key,
      final String? encryptionIv,
      final double? aiConfidence,
      final String? aiModelVersion,
      final int piiCount,
      final String? detectedColumn,
      final String consentStatus,
      final DateTime? consentRequestedAt,
      final DateTime? consentRespondedAt,
      final String? dataPrincipalPhone,
      final bool isVaulted,
      final bool isLocalDeleted,
      final DateTime? localDeletedAt,
      final DateTime? retentionUntil,
      final DateTime? deletedAt,
      final DateTime? createdAt,
      final DateTime? updatedAt}) = _$PIIDocumentImpl;

  factory _PIIDocument.fromJson(Map<String, dynamic> json) =
      _$PIIDocumentImpl.fromJson;

  @override
  String get id;
  @override
  String get tenantId;
  @override
  String get uploadedBy;
  @override
  String get documentType;
  @override
  String get fileSource;
  @override
  String? get originalFilename;
  @override
  int? get fileSizeBytes;
  @override
  String get fileHashSha256;
  @override
  String get s3Key;
  @override
  String? get encryptionIv;
  @override
  double? get aiConfidence;
  @override
  String? get aiModelVersion;
  @override
  int get piiCount;
  @override
  String? get detectedColumn;
  @override
  String get consentStatus;
  @override
  DateTime? get consentRequestedAt;
  @override
  DateTime? get consentRespondedAt;
  @override
  String? get dataPrincipalPhone;
  @override
  bool get isVaulted;
  @override
  bool get isLocalDeleted;
  @override
  DateTime? get localDeletedAt;
  @override
  DateTime? get retentionUntil;
  @override
  DateTime? get deletedAt;
  @override
  DateTime? get createdAt;
  @override
  DateTime? get updatedAt;
  @override
  @JsonKey(ignore: true)
  _$$PIIDocumentImplCopyWith<_$PIIDocumentImpl> get copyWith =>
      throw _privateConstructorUsedError;
}
