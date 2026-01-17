// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'anomaly_event.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

T _$identity<T>(T value) => value;

final _privateConstructorUsedError = UnsupportedError(
    'It seems like you constructed your class using `MyClass._()`. This constructor is only meant to be used by freezed and you are not supposed to need it nor use it.\nPlease check the documentation here for more information: https://github.com/rrousselGit/freezed#adding-getters-and-methods-to-our-models');

AnomalyEvent _$AnomalyEventFromJson(Map<String, dynamic> json) {
  return _AnomalyEvent.fromJson(json);
}

/// @nodoc
mixin _$AnomalyEvent {
  String get id => throw _privateConstructorUsedError;
  String get tenantId => throw _privateConstructorUsedError;
  String? get profileId => throw _privateConstructorUsedError;
  String get anomalyType => throw _privateConstructorUsedError;
  String get severity => throw _privateConstructorUsedError;
  String? get description => throw _privateConstructorUsedError;
  Map<String, dynamic>? get details => throw _privateConstructorUsedError;
  String? get fileInvolved => throw _privateConstructorUsedError;
  String? get deviceId => throw _privateConstructorUsedError;
  String? get ipAddress => throw _privateConstructorUsedError;
  bool get resolved => throw _privateConstructorUsedError;
  String? get resolvedBy => throw _privateConstructorUsedError;
  DateTime? get resolvedAt => throw _privateConstructorUsedError;
  String? get resolutionNotes => throw _privateConstructorUsedError;
  DateTime? get createdAt => throw _privateConstructorUsedError;

  Map<String, dynamic> toJson() => throw _privateConstructorUsedError;
  @JsonKey(ignore: true)
  $AnomalyEventCopyWith<AnomalyEvent> get copyWith =>
      throw _privateConstructorUsedError;
}

/// @nodoc
abstract class $AnomalyEventCopyWith<$Res> {
  factory $AnomalyEventCopyWith(
          AnomalyEvent value, $Res Function(AnomalyEvent) then) =
      _$AnomalyEventCopyWithImpl<$Res, AnomalyEvent>;
  @useResult
  $Res call(
      {String id,
      String tenantId,
      String? profileId,
      String anomalyType,
      String severity,
      String? description,
      Map<String, dynamic>? details,
      String? fileInvolved,
      String? deviceId,
      String? ipAddress,
      bool resolved,
      String? resolvedBy,
      DateTime? resolvedAt,
      String? resolutionNotes,
      DateTime? createdAt});
}

/// @nodoc
class _$AnomalyEventCopyWithImpl<$Res, $Val extends AnomalyEvent>
    implements $AnomalyEventCopyWith<$Res> {
  _$AnomalyEventCopyWithImpl(this._value, this._then);

  // ignore: unused_field
  final $Val _value;
  // ignore: unused_field
  final $Res Function($Val) _then;

  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? id = null,
    Object? tenantId = null,
    Object? profileId = freezed,
    Object? anomalyType = null,
    Object? severity = null,
    Object? description = freezed,
    Object? details = freezed,
    Object? fileInvolved = freezed,
    Object? deviceId = freezed,
    Object? ipAddress = freezed,
    Object? resolved = null,
    Object? resolvedBy = freezed,
    Object? resolvedAt = freezed,
    Object? resolutionNotes = freezed,
    Object? createdAt = freezed,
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
      profileId: freezed == profileId
          ? _value.profileId
          : profileId // ignore: cast_nullable_to_non_nullable
              as String?,
      anomalyType: null == anomalyType
          ? _value.anomalyType
          : anomalyType // ignore: cast_nullable_to_non_nullable
              as String,
      severity: null == severity
          ? _value.severity
          : severity // ignore: cast_nullable_to_non_nullable
              as String,
      description: freezed == description
          ? _value.description
          : description // ignore: cast_nullable_to_non_nullable
              as String?,
      details: freezed == details
          ? _value.details
          : details // ignore: cast_nullable_to_non_nullable
              as Map<String, dynamic>?,
      fileInvolved: freezed == fileInvolved
          ? _value.fileInvolved
          : fileInvolved // ignore: cast_nullable_to_non_nullable
              as String?,
      deviceId: freezed == deviceId
          ? _value.deviceId
          : deviceId // ignore: cast_nullable_to_non_nullable
              as String?,
      ipAddress: freezed == ipAddress
          ? _value.ipAddress
          : ipAddress // ignore: cast_nullable_to_non_nullable
              as String?,
      resolved: null == resolved
          ? _value.resolved
          : resolved // ignore: cast_nullable_to_non_nullable
              as bool,
      resolvedBy: freezed == resolvedBy
          ? _value.resolvedBy
          : resolvedBy // ignore: cast_nullable_to_non_nullable
              as String?,
      resolvedAt: freezed == resolvedAt
          ? _value.resolvedAt
          : resolvedAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
      resolutionNotes: freezed == resolutionNotes
          ? _value.resolutionNotes
          : resolutionNotes // ignore: cast_nullable_to_non_nullable
              as String?,
      createdAt: freezed == createdAt
          ? _value.createdAt
          : createdAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
    ) as $Val);
  }
}

/// @nodoc
abstract class _$$AnomalyEventImplCopyWith<$Res>
    implements $AnomalyEventCopyWith<$Res> {
  factory _$$AnomalyEventImplCopyWith(
          _$AnomalyEventImpl value, $Res Function(_$AnomalyEventImpl) then) =
      __$$AnomalyEventImplCopyWithImpl<$Res>;
  @override
  @useResult
  $Res call(
      {String id,
      String tenantId,
      String? profileId,
      String anomalyType,
      String severity,
      String? description,
      Map<String, dynamic>? details,
      String? fileInvolved,
      String? deviceId,
      String? ipAddress,
      bool resolved,
      String? resolvedBy,
      DateTime? resolvedAt,
      String? resolutionNotes,
      DateTime? createdAt});
}

/// @nodoc
class __$$AnomalyEventImplCopyWithImpl<$Res>
    extends _$AnomalyEventCopyWithImpl<$Res, _$AnomalyEventImpl>
    implements _$$AnomalyEventImplCopyWith<$Res> {
  __$$AnomalyEventImplCopyWithImpl(
      _$AnomalyEventImpl _value, $Res Function(_$AnomalyEventImpl) _then)
      : super(_value, _then);

  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? id = null,
    Object? tenantId = null,
    Object? profileId = freezed,
    Object? anomalyType = null,
    Object? severity = null,
    Object? description = freezed,
    Object? details = freezed,
    Object? fileInvolved = freezed,
    Object? deviceId = freezed,
    Object? ipAddress = freezed,
    Object? resolved = null,
    Object? resolvedBy = freezed,
    Object? resolvedAt = freezed,
    Object? resolutionNotes = freezed,
    Object? createdAt = freezed,
  }) {
    return _then(_$AnomalyEventImpl(
      id: null == id
          ? _value.id
          : id // ignore: cast_nullable_to_non_nullable
              as String,
      tenantId: null == tenantId
          ? _value.tenantId
          : tenantId // ignore: cast_nullable_to_non_nullable
              as String,
      profileId: freezed == profileId
          ? _value.profileId
          : profileId // ignore: cast_nullable_to_non_nullable
              as String?,
      anomalyType: null == anomalyType
          ? _value.anomalyType
          : anomalyType // ignore: cast_nullable_to_non_nullable
              as String,
      severity: null == severity
          ? _value.severity
          : severity // ignore: cast_nullable_to_non_nullable
              as String,
      description: freezed == description
          ? _value.description
          : description // ignore: cast_nullable_to_non_nullable
              as String?,
      details: freezed == details
          ? _value._details
          : details // ignore: cast_nullable_to_non_nullable
              as Map<String, dynamic>?,
      fileInvolved: freezed == fileInvolved
          ? _value.fileInvolved
          : fileInvolved // ignore: cast_nullable_to_non_nullable
              as String?,
      deviceId: freezed == deviceId
          ? _value.deviceId
          : deviceId // ignore: cast_nullable_to_non_nullable
              as String?,
      ipAddress: freezed == ipAddress
          ? _value.ipAddress
          : ipAddress // ignore: cast_nullable_to_non_nullable
              as String?,
      resolved: null == resolved
          ? _value.resolved
          : resolved // ignore: cast_nullable_to_non_nullable
              as bool,
      resolvedBy: freezed == resolvedBy
          ? _value.resolvedBy
          : resolvedBy // ignore: cast_nullable_to_non_nullable
              as String?,
      resolvedAt: freezed == resolvedAt
          ? _value.resolvedAt
          : resolvedAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
      resolutionNotes: freezed == resolutionNotes
          ? _value.resolutionNotes
          : resolutionNotes // ignore: cast_nullable_to_non_nullable
              as String?,
      createdAt: freezed == createdAt
          ? _value.createdAt
          : createdAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
    ));
  }
}

/// @nodoc
@JsonSerializable()
class _$AnomalyEventImpl implements _AnomalyEvent {
  const _$AnomalyEventImpl(
      {required this.id,
      required this.tenantId,
      this.profileId,
      required this.anomalyType,
      required this.severity,
      this.description,
      final Map<String, dynamic>? details,
      this.fileInvolved,
      this.deviceId,
      this.ipAddress,
      this.resolved = false,
      this.resolvedBy,
      this.resolvedAt,
      this.resolutionNotes,
      this.createdAt})
      : _details = details;

  factory _$AnomalyEventImpl.fromJson(Map<String, dynamic> json) =>
      _$$AnomalyEventImplFromJson(json);

  @override
  final String id;
  @override
  final String tenantId;
  @override
  final String? profileId;
  @override
  final String anomalyType;
  @override
  final String severity;
  @override
  final String? description;
  final Map<String, dynamic>? _details;
  @override
  Map<String, dynamic>? get details {
    final value = _details;
    if (value == null) return null;
    if (_details is EqualUnmodifiableMapView) return _details;
    // ignore: implicit_dynamic_type
    return EqualUnmodifiableMapView(value);
  }

  @override
  final String? fileInvolved;
  @override
  final String? deviceId;
  @override
  final String? ipAddress;
  @override
  @JsonKey()
  final bool resolved;
  @override
  final String? resolvedBy;
  @override
  final DateTime? resolvedAt;
  @override
  final String? resolutionNotes;
  @override
  final DateTime? createdAt;

  @override
  String toString() {
    return 'AnomalyEvent(id: $id, tenantId: $tenantId, profileId: $profileId, anomalyType: $anomalyType, severity: $severity, description: $description, details: $details, fileInvolved: $fileInvolved, deviceId: $deviceId, ipAddress: $ipAddress, resolved: $resolved, resolvedBy: $resolvedBy, resolvedAt: $resolvedAt, resolutionNotes: $resolutionNotes, createdAt: $createdAt)';
  }

  @override
  bool operator ==(Object other) {
    return identical(this, other) ||
        (other.runtimeType == runtimeType &&
            other is _$AnomalyEventImpl &&
            (identical(other.id, id) || other.id == id) &&
            (identical(other.tenantId, tenantId) ||
                other.tenantId == tenantId) &&
            (identical(other.profileId, profileId) ||
                other.profileId == profileId) &&
            (identical(other.anomalyType, anomalyType) ||
                other.anomalyType == anomalyType) &&
            (identical(other.severity, severity) ||
                other.severity == severity) &&
            (identical(other.description, description) ||
                other.description == description) &&
            const DeepCollectionEquality().equals(other._details, _details) &&
            (identical(other.fileInvolved, fileInvolved) ||
                other.fileInvolved == fileInvolved) &&
            (identical(other.deviceId, deviceId) ||
                other.deviceId == deviceId) &&
            (identical(other.ipAddress, ipAddress) ||
                other.ipAddress == ipAddress) &&
            (identical(other.resolved, resolved) ||
                other.resolved == resolved) &&
            (identical(other.resolvedBy, resolvedBy) ||
                other.resolvedBy == resolvedBy) &&
            (identical(other.resolvedAt, resolvedAt) ||
                other.resolvedAt == resolvedAt) &&
            (identical(other.resolutionNotes, resolutionNotes) ||
                other.resolutionNotes == resolutionNotes) &&
            (identical(other.createdAt, createdAt) ||
                other.createdAt == createdAt));
  }

  @JsonKey(ignore: true)
  @override
  int get hashCode => Object.hash(
      runtimeType,
      id,
      tenantId,
      profileId,
      anomalyType,
      severity,
      description,
      const DeepCollectionEquality().hash(_details),
      fileInvolved,
      deviceId,
      ipAddress,
      resolved,
      resolvedBy,
      resolvedAt,
      resolutionNotes,
      createdAt);

  @JsonKey(ignore: true)
  @override
  @pragma('vm:prefer-inline')
  _$$AnomalyEventImplCopyWith<_$AnomalyEventImpl> get copyWith =>
      __$$AnomalyEventImplCopyWithImpl<_$AnomalyEventImpl>(this, _$identity);

  @override
  Map<String, dynamic> toJson() {
    return _$$AnomalyEventImplToJson(
      this,
    );
  }
}

abstract class _AnomalyEvent implements AnomalyEvent {
  const factory _AnomalyEvent(
      {required final String id,
      required final String tenantId,
      final String? profileId,
      required final String anomalyType,
      required final String severity,
      final String? description,
      final Map<String, dynamic>? details,
      final String? fileInvolved,
      final String? deviceId,
      final String? ipAddress,
      final bool resolved,
      final String? resolvedBy,
      final DateTime? resolvedAt,
      final String? resolutionNotes,
      final DateTime? createdAt}) = _$AnomalyEventImpl;

  factory _AnomalyEvent.fromJson(Map<String, dynamic> json) =
      _$AnomalyEventImpl.fromJson;

  @override
  String get id;
  @override
  String get tenantId;
  @override
  String? get profileId;
  @override
  String get anomalyType;
  @override
  String get severity;
  @override
  String? get description;
  @override
  Map<String, dynamic>? get details;
  @override
  String? get fileInvolved;
  @override
  String? get deviceId;
  @override
  String? get ipAddress;
  @override
  bool get resolved;
  @override
  String? get resolvedBy;
  @override
  DateTime? get resolvedAt;
  @override
  String? get resolutionNotes;
  @override
  DateTime? get createdAt;
  @override
  @JsonKey(ignore: true)
  _$$AnomalyEventImplCopyWith<_$AnomalyEventImpl> get copyWith =>
      throw _privateConstructorUsedError;
}
