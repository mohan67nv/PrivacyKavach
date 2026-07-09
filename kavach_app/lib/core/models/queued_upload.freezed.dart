// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'queued_upload.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

T _$identity<T>(T value) => value;

final _privateConstructorUsedError = UnsupportedError(
    'It seems like you constructed your class using `MyClass._()`. This constructor is only meant to be used by freezed and you are not supposed to need it nor use it.\nPlease check the documentation here for more information: https://github.com/rrousselGit/freezed#adding-getters-and-methods-to-our-models');

QueuedUpload _$QueuedUploadFromJson(Map<String, dynamic> json) {
  return _QueuedUpload.fromJson(json);
}

/// @nodoc
mixin _$QueuedUpload {
  String get id => throw _privateConstructorUsedError;
  String get localEncryptedPath => throw _privateConstructorUsedError;
  String get tenantId => throw _privateConstructorUsedError;
  String get documentType => throw _privateConstructorUsedError;
  String get fileHash => throw _privateConstructorUsedError;
  String get nonce => throw _privateConstructorUsedError;
  int get retryCount => throw _privateConstructorUsedError;
  DateTime get queuedAt => throw _privateConstructorUsedError;
  UploadStatus get status => throw _privateConstructorUsedError;

  Map<String, dynamic> toJson() => throw _privateConstructorUsedError;
  @JsonKey(ignore: true)
  $QueuedUploadCopyWith<QueuedUpload> get copyWith =>
      throw _privateConstructorUsedError;
}

/// @nodoc
abstract class $QueuedUploadCopyWith<$Res> {
  factory $QueuedUploadCopyWith(
          QueuedUpload value, $Res Function(QueuedUpload) then) =
      _$QueuedUploadCopyWithImpl<$Res, QueuedUpload>;
  @useResult
  $Res call(
      {String id,
      String localEncryptedPath,
      String tenantId,
      String documentType,
      String fileHash,
      String nonce,
      int retryCount,
      DateTime queuedAt,
      UploadStatus status});
}

/// @nodoc
class _$QueuedUploadCopyWithImpl<$Res, $Val extends QueuedUpload>
    implements $QueuedUploadCopyWith<$Res> {
  _$QueuedUploadCopyWithImpl(this._value, this._then);

  // ignore: unused_field
  final $Val _value;
  // ignore: unused_field
  final $Res Function($Val) _then;

  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? id = null,
    Object? localEncryptedPath = null,
    Object? tenantId = null,
    Object? documentType = null,
    Object? fileHash = null,
    Object? nonce = null,
    Object? retryCount = null,
    Object? queuedAt = null,
    Object? status = null,
  }) {
    return _then(_value.copyWith(
      id: null == id
          ? _value.id
          : id // ignore: cast_nullable_to_non_nullable
              as String,
      localEncryptedPath: null == localEncryptedPath
          ? _value.localEncryptedPath
          : localEncryptedPath // ignore: cast_nullable_to_non_nullable
              as String,
      tenantId: null == tenantId
          ? _value.tenantId
          : tenantId // ignore: cast_nullable_to_non_nullable
              as String,
      documentType: null == documentType
          ? _value.documentType
          : documentType // ignore: cast_nullable_to_non_nullable
              as String,
      fileHash: null == fileHash
          ? _value.fileHash
          : fileHash // ignore: cast_nullable_to_non_nullable
              as String,
      nonce: null == nonce
          ? _value.nonce
          : nonce // ignore: cast_nullable_to_non_nullable
              as String,
      retryCount: null == retryCount
          ? _value.retryCount
          : retryCount // ignore: cast_nullable_to_non_nullable
              as int,
      queuedAt: null == queuedAt
          ? _value.queuedAt
          : queuedAt // ignore: cast_nullable_to_non_nullable
              as DateTime,
      status: null == status
          ? _value.status
          : status // ignore: cast_nullable_to_non_nullable
              as UploadStatus,
    ) as $Val);
  }
}

/// @nodoc
abstract class _$$QueuedUploadImplCopyWith<$Res>
    implements $QueuedUploadCopyWith<$Res> {
  factory _$$QueuedUploadImplCopyWith(
          _$QueuedUploadImpl value, $Res Function(_$QueuedUploadImpl) then) =
      __$$QueuedUploadImplCopyWithImpl<$Res>;
  @override
  @useResult
  $Res call(
      {String id,
      String localEncryptedPath,
      String tenantId,
      String documentType,
      String fileHash,
      String nonce,
      int retryCount,
      DateTime queuedAt,
      UploadStatus status});
}

/// @nodoc
class __$$QueuedUploadImplCopyWithImpl<$Res>
    extends _$QueuedUploadCopyWithImpl<$Res, _$QueuedUploadImpl>
    implements _$$QueuedUploadImplCopyWith<$Res> {
  __$$QueuedUploadImplCopyWithImpl(
      _$QueuedUploadImpl _value, $Res Function(_$QueuedUploadImpl) _then)
      : super(_value, _then);

  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? id = null,
    Object? localEncryptedPath = null,
    Object? tenantId = null,
    Object? documentType = null,
    Object? fileHash = null,
    Object? nonce = null,
    Object? retryCount = null,
    Object? queuedAt = null,
    Object? status = null,
  }) {
    return _then(_$QueuedUploadImpl(
      id: null == id
          ? _value.id
          : id // ignore: cast_nullable_to_non_nullable
              as String,
      localEncryptedPath: null == localEncryptedPath
          ? _value.localEncryptedPath
          : localEncryptedPath // ignore: cast_nullable_to_non_nullable
              as String,
      tenantId: null == tenantId
          ? _value.tenantId
          : tenantId // ignore: cast_nullable_to_non_nullable
              as String,
      documentType: null == documentType
          ? _value.documentType
          : documentType // ignore: cast_nullable_to_non_nullable
              as String,
      fileHash: null == fileHash
          ? _value.fileHash
          : fileHash // ignore: cast_nullable_to_non_nullable
              as String,
      nonce: null == nonce
          ? _value.nonce
          : nonce // ignore: cast_nullable_to_non_nullable
              as String,
      retryCount: null == retryCount
          ? _value.retryCount
          : retryCount // ignore: cast_nullable_to_non_nullable
              as int,
      queuedAt: null == queuedAt
          ? _value.queuedAt
          : queuedAt // ignore: cast_nullable_to_non_nullable
              as DateTime,
      status: null == status
          ? _value.status
          : status // ignore: cast_nullable_to_non_nullable
              as UploadStatus,
    ));
  }
}

/// @nodoc
@JsonSerializable()
class _$QueuedUploadImpl implements _QueuedUpload {
  const _$QueuedUploadImpl(
      {required this.id,
      required this.localEncryptedPath,
      required this.tenantId,
      required this.documentType,
      required this.fileHash,
      required this.nonce,
      this.retryCount = 0,
      required this.queuedAt,
      this.status = UploadStatus.pending});

  factory _$QueuedUploadImpl.fromJson(Map<String, dynamic> json) =>
      _$$QueuedUploadImplFromJson(json);

  @override
  final String id;
  @override
  final String localEncryptedPath;
  @override
  final String tenantId;
  @override
  final String documentType;
  @override
  final String fileHash;
  @override
  final String nonce;
  @override
  @JsonKey()
  final int retryCount;
  @override
  final DateTime queuedAt;
  @override
  @JsonKey()
  final UploadStatus status;

  @override
  String toString() {
    return 'QueuedUpload(id: $id, localEncryptedPath: $localEncryptedPath, tenantId: $tenantId, documentType: $documentType, fileHash: $fileHash, nonce: $nonce, retryCount: $retryCount, queuedAt: $queuedAt, status: $status)';
  }

  @override
  bool operator ==(Object other) {
    return identical(this, other) ||
        (other.runtimeType == runtimeType &&
            other is _$QueuedUploadImpl &&
            (identical(other.id, id) || other.id == id) &&
            (identical(other.localEncryptedPath, localEncryptedPath) ||
                other.localEncryptedPath == localEncryptedPath) &&
            (identical(other.tenantId, tenantId) ||
                other.tenantId == tenantId) &&
            (identical(other.documentType, documentType) ||
                other.documentType == documentType) &&
            (identical(other.fileHash, fileHash) ||
                other.fileHash == fileHash) &&
            (identical(other.nonce, nonce) || other.nonce == nonce) &&
            (identical(other.retryCount, retryCount) ||
                other.retryCount == retryCount) &&
            (identical(other.queuedAt, queuedAt) ||
                other.queuedAt == queuedAt) &&
            (identical(other.status, status) || other.status == status));
  }

  @JsonKey(ignore: true)
  @override
  int get hashCode => Object.hash(runtimeType, id, localEncryptedPath, tenantId,
      documentType, fileHash, nonce, retryCount, queuedAt, status);

  @JsonKey(ignore: true)
  @override
  @pragma('vm:prefer-inline')
  _$$QueuedUploadImplCopyWith<_$QueuedUploadImpl> get copyWith =>
      __$$QueuedUploadImplCopyWithImpl<_$QueuedUploadImpl>(this, _$identity);

  @override
  Map<String, dynamic> toJson() {
    return _$$QueuedUploadImplToJson(
      this,
    );
  }
}

abstract class _QueuedUpload implements QueuedUpload {
  const factory _QueuedUpload(
      {required final String id,
      required final String localEncryptedPath,
      required final String tenantId,
      required final String documentType,
      required final String fileHash,
      required final String nonce,
      final int retryCount,
      required final DateTime queuedAt,
      final UploadStatus status}) = _$QueuedUploadImpl;

  factory _QueuedUpload.fromJson(Map<String, dynamic> json) =
      _$QueuedUploadImpl.fromJson;

  @override
  String get id;
  @override
  String get localEncryptedPath;
  @override
  String get tenantId;
  @override
  String get documentType;
  @override
  String get fileHash;
  @override
  String get nonce;
  @override
  int get retryCount;
  @override
  DateTime get queuedAt;
  @override
  UploadStatus get status;
  @override
  @JsonKey(ignore: true)
  _$$QueuedUploadImplCopyWith<_$QueuedUploadImpl> get copyWith =>
      throw _privateConstructorUsedError;
}
