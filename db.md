## Table `tenants`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `gstin` | `varchar` |  Nullable Unique |
| `business_name` | `varchar` |  |
| `industry` | `industry_type` |  |
| `onboarding_type` | `onboarding_type` |  |
| `primary_phone` | `varchar` |  |
| `primary_email` | `varchar` |  |
| `city` | `varchar` |  Nullable |
| `state` | `varchar` |  Nullable |
| `pincode` | `varchar` |  Nullable |
| `subscription_plan` | `varchar` |  Nullable |
| `subscription_status` | `varchar` |  Nullable |
| `subscription_expires_at` | `timestamptz` |  Nullable |
| `compliance_score` | `numeric` |  Nullable |
| `total_pii_vaulted` | `int4` |  Nullable |
| `total_consents_collected` | `int4` |  Nullable |
| `encryption_key_id` | `varchar` |  Nullable |
| `s3_prefix` | `varchar` |  Nullable |
| `detection_threshold` | `numeric` |  Nullable |
| `auto_vault_enabled` | `bool` |  Nullable |
| `gallery_scan_enabled` | `bool` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |
| `updated_at` | `timestamptz` |  Nullable |
| `is_active` | `bool` |  Nullable |
| `agent_enabled` | `bool` |  |

## Table `profiles`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  Nullable |
| `phone` | `varchar` |  |
| `full_name` | `varchar` |  Nullable |
| `email` | `varchar` |  Nullable |
| `avatar_url` | `varchar` |  Nullable |
| `role` | `user_role` |  |
| `department` | `varchar` |  Nullable |
| `permissions` | `jsonb` |  Nullable |
| `device_id` | `varchar` |  Nullable |
| `fcm_token` | `varchar` |  Nullable |
| `app_version` | `varchar` |  Nullable |
| `biometric_enabled` | `bool` |  Nullable |
| `last_login` | `timestamptz` |  Nullable |
| `last_active_at` | `timestamptz` |  Nullable |
| `ca_license_number` | `varchar` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |
| `updated_at` | `timestamptz` |  Nullable |
| `is_active` | `bool` |  Nullable |
| `user_type` | `text` |  |
| `parent_ca_id` | `uuid` |  Nullable |
| `has_kavach_app` | `bool` |  Nullable |
| `app_device_id` | `text` |  Nullable |
| `rbac_role` | `text` |  Nullable |
| `client_category` | `_text` |  Nullable |
| `remote_wipe_pending` | `bool` |  Nullable |
| `last_app_heartbeat` | `timestamptz` |  Nullable |
| `authenticator_enabled` | `bool` |  Nullable |
| `department_id` | `uuid` |  Nullable |
| `rbac_role_v2` | `rbac_role` |  Nullable |
| `client_categories` | `_client_category` |  Nullable |
| `preferred_language` | `varchar` |  Nullable |
| `whatsapp_verified` | `bool` |  Nullable |
| `last_2fa_at` | `timestamptz` |  Nullable |
| `fcm_token_updated_at` | `timestamptz` |  Nullable |

## Table `ca_partnerships`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `ca_profile_id` | `uuid` |  |
| `client_tenant_id` | `uuid` |  |
| `commission_rate` | `numeric` |  Nullable |
| `status` | `varchar` |  Nullable |
| `invite_code` | `varchar` |  Nullable Unique |
| `invited_at` | `timestamptz` |  Nullable |
| `accepted_at` | `timestamptz` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |

## Table `pii_inventory`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `uploaded_by` | `uuid` |  |
| `document_type` | `pii_document_type` |  |
| `file_source` | `file_source` |  |
| `original_filename` | `varchar` |  Nullable |
| `file_size_bytes` | `int8` |  Nullable |
| `file_hash_sha256` | `varchar` |  |
| `s3_key` | `varchar` |  |
| `encryption_iv` | `varchar` |  Nullable |
| `ai_confidence` | `numeric` |  Nullable |
| `ai_model_version` | `varchar` |  Nullable |
| `pii_count` | `int4` |  Nullable |
| `detected_column` | `varchar` |  Nullable |
| `consent_status` | `consent_status` |  Nullable |
| `consent_requested_at` | `timestamptz` |  Nullable |
| `consent_responded_at` | `timestamptz` |  Nullable |
| `data_principal_phone` | `varchar` |  Nullable |
| `is_vaulted` | `bool` |  Nullable |
| `is_local_deleted` | `bool` |  Nullable |
| `local_deleted_at` | `timestamptz` |  Nullable |
| `retention_until` | `timestamptz` |  Nullable |
| `deleted_at` | `timestamptz` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |
| `updated_at` | `timestamptz` |  Nullable |
| `data_principal_name` | `text` |  Nullable |
| `uploaded_via` | `text` |  Nullable |
| `upload_link_id` | `uuid` |  Nullable |
| `consent_artifact_id` | `uuid` |  Nullable |
| `uploaded_by_staff_id` | `uuid` |  Nullable |
| `deletion_status` | `text` |  Nullable |
| `deletion_certificate_id` | `uuid` |  Nullable |
| `is_minor` | `bool` |  |
| `guardian_phone` | `text` |  Nullable |
| `redacted_s3_key` | `text` |  Nullable |
| `redaction_status` | `text` |  Nullable |

## Table `consent_logs`

Stores anonymous consent preferences for visitors

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `pii_inventory_id` | `uuid` |  Nullable |
| `data_principal_phone_hash` | `varchar` |  |
| `action` | `varchar` |  |
| `actor_id` | `uuid` |  Nullable |
| `actor_role` | `user_role` |  Nullable |
| `ip_address` | `inet` |  Nullable |
| `device_id` | `varchar` |  Nullable |
| `device_info` | `jsonb` |  Nullable |
| `consent_method` | `varchar` |  Nullable |
| `consent_version` | `varchar` |  Nullable |
| `language_code` | `varchar` |  Nullable |
| `log_hash_sha256` | `varchar` |  |
| `previous_log_hash` | `varchar` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |
| `visitor_id` | `uuid` |  Nullable |
| `ip_hash` | `text` |  Nullable |
| `user_agent` | `text` |  Nullable |
| `preferences` | `jsonb` |  Nullable |
| `guardian_phone` | `text` |  Nullable |
| `is_guardian_consent` | `bool` |  |
| `chain_seq` | `int8` |  Nullable |
| `client_signature` | `varchar` |  Nullable |

## Table `audit_access_requests`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `ca_profile_id` | `uuid` |  |
| `tenant_id` | `uuid` |  |
| `pii_inventory_id` | `uuid` |  Nullable |
| `reason` | `text` |  |
| `status` | `varchar` |  Nullable |
| `approved_by` | `uuid` |  Nullable |
| `approved_at` | `timestamptz` |  Nullable |
| `biometric_verified` | `bool` |  Nullable |
| `access_expires_at` | `timestamptz` |  Nullable |
| `accessed_at` | `timestamptz` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |

## Table `anomaly_events`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `profile_id` | `uuid` |  Nullable |
| `anomaly_type` | `anomaly_type` |  |
| `severity` | `severity_level` |  |
| `description` | `text` |  Nullable |
| `details` | `jsonb` |  Nullable |
| `file_involved` | `uuid` |  Nullable |
| `device_id` | `varchar` |  Nullable |
| `ip_address` | `inet` |  Nullable |
| `resolved` | `bool` |  Nullable |
| `resolved_by` | `uuid` |  Nullable |
| `resolved_at` | `timestamptz` |  Nullable |
| `resolution_notes` | `text` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |

## Table `compliance_reports`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `report_type` | `varchar` |  |
| `report_period_start` | `date` |  Nullable |
| `report_period_end` | `date` |  Nullable |
| `report_data` | `jsonb` |  Nullable |
| `pdf_s3_key` | `varchar` |  Nullable |
| `generated_by` | `uuid` |  Nullable |
| `signed_by` | `uuid` |  Nullable |
| `signature_hash` | `varchar` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |

## Table `scanner_stats`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `profile_id` | `uuid` |  |
| `device_id` | `varchar` |  |
| `stat_date` | `date` |  |
| `whatsapp_scanned` | `int4` |  Nullable |
| `whatsapp_pii_found` | `int4` |  Nullable |
| `camera_scanned` | `int4` |  Nullable |
| `camera_pii_found` | `int4` |  Nullable |
| `downloads_scanned` | `int4` |  Nullable |
| `downloads_pii_found` | `int4` |  Nullable |
| `gallery_scanned` | `int4` |  Nullable |
| `gallery_pii_found` | `int4` |  Nullable |
| `total_files_scanned` | `int4` |  Nullable |
| `total_pii_detected` | `int4` |  Nullable |
| `total_vaulted` | `int4` |  Nullable |
| `total_local_deleted` | `int4` |  Nullable |
| `avg_detection_time_ms` | `int4` |  Nullable |
| `battery_used_percent` | `numeric` |  Nullable |
| `updated_at` | `timestamptz` |  Nullable |

## Table `audit_ledger`

Immutable hash-chain audit log for DPDP compliance

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `log_id` | `uuid` | Primary |
| `sequence_number` | `int8` |  |
| `actor_id` | `uuid` |  |
| `actor_type` | `text` |  |
| `action_type` | `text` |  |
| `ip_address` | `inet` |  Nullable |
| `device_fingerprint` | `text` |  Nullable |
| `device_type` | `text` |  Nullable |
| `app_version` | `text` |  Nullable |
| `geo_location` | `jsonb` |  Nullable |
| `timestamp` | `timestamptz` |  |
| `purpose_code` | `text` |  Nullable |
| `purpose_description` | `text` |  Nullable |
| `target_type` | `text` |  Nullable |
| `target_id` | `uuid` |  Nullable |
| `target_phone` | `text` |  Nullable |
| `target_metadata` | `jsonb` |  Nullable |
| `action_status` | `text` |  Nullable |
| `error_message` | `text` |  Nullable |
| `previous_hash` | `text` |  |
| `current_hash` | `text` |  |
| `tenant_id` | `uuid` |  |
| `auth_token_ref` | `text` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |

## Table `upload_links`

Web upload links for non-Kavach app clients

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `link_code` | `text` |  Unique |
| `full_url` | `text` |  |
| `created_by` | `uuid` |  |
| `tenant_id` | `uuid` |  |
| `client_name` | `text` |  |
| `client_phone` | `text` |  |
| `client_email` | `text` |  Nullable |
| `client_gstin` | `text` |  Nullable |
| `purpose_code` | `text` |  |
| `purpose_description` | `text` |  Nullable |
| `expires_at` | `timestamptz` |  |
| `max_uploads` | `int4` |  Nullable |
| `uploads_used` | `int4` |  Nullable |
| `consent_text` | `text` |  |
| `consent_language` | `text` |  Nullable |
| `require_explicit_consent` | `bool` |  Nullable |
| `status` | `text` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |
| `last_used_at` | `timestamptz` |  Nullable |
| `total_views` | `int4` |  Nullable |
| `successful_uploads` | `int4` |  Nullable |
| `portal_type` | `text` |  |
| `requires_signature` | `bool` |  |
| `required_docs` | `_text` |  |

## Table `consent_artifacts`

Verifiable consent records for DPDP compliance

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `consent_type` | `text` |  |
| `data_principal_phone` | `text` |  |
| `data_principal_name` | `text` |  Nullable |
| `data_principal_email` | `text` |  Nullable |
| `data_fiduciary_id` | `uuid` |  |
| `tenant_id` | `uuid` |  |
| `purpose_code` | `text` |  |
| `purpose_description` | `text` |  |
| `document_ids` | `_uuid` |  Nullable |
| `artifact_json` | `jsonb` |  |
| `whatsapp_message_id` | `text` |  Nullable |
| `whatsapp_response` | `text` |  Nullable |
| `status` | `text` |  Nullable |
| `revoked_at` | `timestamptz` |  Nullable |
| `revoked_reason` | `text` |  Nullable |
| `valid_from` | `timestamptz` |  Nullable |
| `valid_until` | `timestamptz` |  Nullable |
| `artifact_hash` | `text` |  |
| `created_at` | `timestamptz` |  Nullable |
| `updated_at` | `timestamptz` |  Nullable |
| `api_key_id` | `uuid` |  Nullable |
| `signature_url` | `text` |  Nullable |

## Table `erasure_requests`

Right to Erasure workflow for DPDP compliance

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `requester_phone` | `text` |  |
| `requester_name` | `text` |  Nullable |
| `request_channel` | `text` |  |
| `tenant_id` | `uuid` |  |
| `data_fiduciary_id` | `uuid` |  |
| `document_ids` | `_uuid` |  Nullable |
| `delete_all` | `bool` |  Nullable |
| `status` | `text` |  Nullable |
| `approved_by` | `uuid` |  Nullable |
| `approved_at` | `timestamptz` |  Nullable |
| `rejection_reason` | `text` |  Nullable |
| `files_deleted` | `int4` |  Nullable |
| `files_retained` | `int4` |  Nullable |
| `retention_reason` | `text` |  Nullable |
| `deletion_certificate_url` | `text` |  Nullable |
| `certificate_generated_at` | `timestamptz` |  Nullable |
| `requested_at` | `timestamptz` |  Nullable |
| `deadline_at` | `timestamptz` |  Nullable |
| `completed_at` | `timestamptz` |  Nullable |
| `request_metadata` | `jsonb` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |
| `updated_at` | `timestamptz` |  Nullable |

## Table `authenticator_sessions`

2FA sessions using Kavach app as security key

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `user_id` | `uuid` |  |
| `session_type` | `text` |  |
| `challenge_token` | `text` |  Unique |
| `challenge_expires_at` | `timestamptz` |  |
| `context_title` | `text` |  |
| `context_description` | `text` |  Nullable |
| `context_metadata` | `jsonb` |  Nullable |
| `status` | `text` |  Nullable |
| `approved_at` | `timestamptz` |  Nullable |
| `approved_device_id` | `text` |  Nullable |
| `biometric_type` | `text` |  Nullable |
| `access_token` | `text` |  Nullable |
| `access_token_expires_at` | `timestamptz` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |
| `updated_at` | `timestamptz` |  Nullable |
| `display_code` | `text` |  Nullable |
| `matched_code` | `text` |  Nullable |
| `redeem_token_hash` | `text` |  Nullable |
| `redeem_token_expires_at` | `timestamptz` |  Nullable |
| `redeemed_at` | `timestamptz` |  Nullable |

## Table `staff_activity_log`

Daily aggregated activity for staff behavior monitoring

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `staff_id` | `uuid` |  |
| `ca_id` | `uuid` |  |
| `tenant_id` | `uuid` |  |
| `activity_date` | `date` |  |
| `documents_scanned` | `int4` |  Nullable |
| `documents_viewed` | `int4` |  Nullable |
| `documents_downloaded` | `int4` |  Nullable |
| `consent_requests_sent` | `int4` |  Nullable |
| `consent_requests_successful` | `int4` |  Nullable |
| `login_count` | `int4` |  Nullable |
| `total_session_minutes` | `int4` |  Nullable |
| `after_hours_access` | `bool` |  Nullable |
| `unusual_location_access` | `bool` |  Nullable |
| `bulk_view_flag` | `bool` |  Nullable |
| `screenshot_attempt_blocked` | `int4` |  Nullable |
| `primary_device_id` | `text` |  Nullable |
| `device_changed` | `bool` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |

## Table `audit_logs`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `actor_id` | `uuid` |  Nullable |
| `actor_name` | `text` |  |
| `actor_role` | `text` |  |
| `action_type` | `text` |  |
| `client_affected` | `uuid` |  Nullable |
| `client_name` | `text` |  Nullable |
| `metadata` | `jsonb` |  Nullable |
| `ip_address` | `inet` |  Nullable |
| `user_agent` | `text` |  Nullable |
| `outcome` | `text` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |
| `department_id` | `uuid` |  Nullable |
| `department_name` | `text` |  Nullable |
| `manager_approved_by` | `uuid` |  Nullable |

## Table `access_requests`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `requester_id` | `uuid` |  |
| `requester_name` | `text` |  |
| `requester_role` | `text` |  |
| `client_id` | `uuid` |  |
| `client_name` | `text` |  |
| `owner_id` | `uuid` |  |
| `access_type` | `text` |  |
| `purpose` | `text` |  |
| `requested_duration_minutes` | `int4` |  Nullable |
| `status` | `text` |  Nullable |
| `requested_at` | `timestamptz` |  Nullable |
| `responded_at` | `timestamptz` |  Nullable |
| `expires_at` | `timestamptz` |  Nullable |
| `response_method` | `text` |  Nullable |
| `response_metadata` | `jsonb` |  Nullable |

## Table `enterprise_departments`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `name` | `text` |  |
| `code` | `text` |  Unique |
| `description` | `text` |  Nullable |
| `manager_id` | `uuid` |  Nullable |
| `wipe_policy_hours` | `int4` |  Nullable |
| `is_active` | `bool` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |
| `updated_at` | `timestamptz` |  Nullable |

## Table `department_invite_codes`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `department_id` | `uuid` |  |
| `code` | `text` |  Unique |
| `qr_data` | `text` |  Nullable |
| `expires_at` | `timestamptz` |  Nullable |
| `max_uses` | `int4` |  Nullable |
| `uses_count` | `int4` |  Nullable |
| `is_active` | `bool` |  Nullable |
| `created_by` | `uuid` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |

## Table `ca_department_access`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `ca_id` | `uuid` |  |
| `department_id` | `uuid` |  |
| `granted_by` | `uuid` |  |
| `granted_at` | `timestamptz` |  Nullable |

## Table `whatsapp_messages`

Log of all WhatsApp bot interactions

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  Nullable |
| `phone_number` | `varchar` |  |
| `direction` | `whatsapp_direction` |  |
| `message_type` | `varchar` |  |
| `content` | `text` |  Nullable |
| `template_name` | `varchar` |  Nullable |
| `template_params` | `jsonb` |  Nullable |
| `status` | `whatsapp_status` |  Nullable |
| `external_message_id` | `varchar` |  Nullable |
| `error_message` | `text` |  Nullable |
| `context_type` | `varchar` |  Nullable |
| `context_id` | `uuid` |  Nullable |
| `sent_at` | `timestamptz` |  Nullable |
| `delivered_at` | `timestamptz` |  Nullable |
| `read_at` | `timestamptz` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |

## Table `ca_access_logs`

Audit trail of CA access to client data - visible to business owners

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `ca_profile_id` | `uuid` |  |
| `staff_profile_id` | `uuid` |  Nullable |
| `client_tenant_id` | `uuid` |  |
| `pii_document_id` | `uuid` |  Nullable |
| `action_type` | `varchar` |  |
| `action_description` | `text` |  Nullable |
| `ip_address` | `inet` |  Nullable |
| `user_agent` | `text` |  Nullable |
| `accessed_at` | `timestamptz` |  Nullable |
| `previous_hash` | `varchar` |  Nullable |
| `current_hash` | `varchar` |  |

## Table `twofa_challenge_log`

Log of 2FA challenges for sensitive actions

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `profile_id` | `uuid` |  |
| `challenge_type` | `varchar` |  |
| `challenge_description` | `text` |  Nullable |
| `status` | `varchar` |  Nullable |
| `responded_at` | `timestamptz` |  Nullable |
| `expires_at` | `timestamptz` |  |
| `action_context` | `jsonb` |  Nullable |
| `ip_address` | `inet` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |

## Table `newsletter_subscriptions`

Stores email subscriptions for the newsletter

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `email` | `text` |  Unique |
| `is_active` | `bool` |  Nullable |
| `subscribed_at` | `timestamptz` |  Nullable |
| `unsubscribed_at` | `timestamptz` |  Nullable |
| `source` | `text` |  Nullable |

## Table `otp_sessions`

Temporary storage for 2Factor OTP session IDs

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `phone` | `text` | Primary |
| `session_id` | `text` |  |
| `created_at` | `timestamptz` |  Nullable |
| `expires_at` | `timestamptz` |  |
| `attempts` | `int4` |  |

## Table `grievance_tickets`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `principal_id` | `uuid` |  Nullable |
| `principal_email` | `text` |  |
| `principal_phone` | `text` |  Nullable |
| `subject` | `text` |  |
| `description` | `text` |  |
| `status` | `grievance_status` |  |
| `resolution` | `text` |  Nullable |
| `assigned_to` | `uuid` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |
| `resolved_at` | `timestamptz` |  Nullable |
| `due_at` | `timestamptz` |  Nullable |

## Table `secure_links`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `pii_inventory_id` | `uuid` |  |
| `tenant_id` | `uuid` |  |
| `created_by` | `uuid` |  |
| `recipient_phone` | `text` |  |
| `link_token` | `text` |  Unique |
| `expires_at` | `timestamptz` |  |
| `max_views` | `int4` |  |
| `current_views` | `int4` |  |
| `is_active` | `bool` |  |
| `requires_otp` | `bool` |  |
| `created_at` | `timestamptz` |  |

## Table `audit_ledger_staging`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `tenant_id` | `uuid` |  Nullable |
| `actor_id` | `uuid` |  Nullable |
| `action` | `text` |  Nullable |
| `resource` | `text` |  Nullable |
| `details` | `jsonb` |  Nullable |
| `ip_address` | `inet` |  Nullable |
| `user_agent` | `text` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |

## Table `rights_requests`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  Nullable |
| `data_principal_phone` | `text` |  |
| `right_type` | `text` |  |
| `status` | `text` |  |
| `details` | `jsonb` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |
| `updated_at` | `timestamptz` |  Nullable |
| `resolved_at` | `timestamptz` |  Nullable |
| `resolved_by` | `uuid` |  Nullable |
| `due_at` | `timestamptz` |  Nullable |
| `reviewed_by` | `uuid` |  Nullable |
| `reviewed_at` | `timestamptz` |  Nullable |
| `review_notes` | `text` |  Nullable |
| `intent_confidence` | `numeric` |  Nullable |
| `source_channel` | `text` |  |

## Table `verification_sessions`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `rights_request_id` | `uuid` |  Nullable |
| `otp_hash` | `text` |  |
| `attempts` | `int4` |  Nullable |
| `expires_at` | `timestamptz` |  |
| `created_at` | `timestamptz` |  Nullable |

## Table `sla_rules`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `request_type` | `text` |  Unique |
| `sla_duration_hours` | `int4` |  |
| `created_at` | `timestamptz` |  Nullable |

## Table `data_principals`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `phone_number` | `text` | Primary |
| `preferred_language` | `text` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |

## Table `purpose_catalog`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `code` | `text` | Primary |
| `description` | `text` |  |
| `requires_explicit_consent` | `bool` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |

## Table `consent_templates`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `purpose_code` | `text` |  Nullable |
| `language_code` | `text` |  |
| `template_text` | `text` |  |

## Table `tenant_settings`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `tenant_id` | `uuid` | Primary |
| `display_name` | `text` |  Nullable |
| `logo_url` | `text` |  Nullable |
| `contact_email` | `text` |  Nullable |
| `webhook_url` | `text` |  Nullable |
| `webhook_secret` | `text` |  Nullable |
| `updated_at` | `timestamptz` |  Nullable |
| `grievance_officer_name` | `text` |  Nullable |
| `grievance_officer_email` | `text` |  Nullable |
| `grievance_officer_phone` | `text` |  Nullable |

## Table `webhook_delivery_queue`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `int8` | Primary |
| `tenant_id` | `uuid` |  Nullable |
| `event_type` | `text` |  |
| `payload` | `jsonb` |  |
| `status` | `text` |  Nullable |
| `retry_count` | `int4` |  Nullable |
| `next_retry_at` | `timestamptz` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |
| `processed_at` | `timestamptz` |  Nullable |
| `error_log` | `text` |  Nullable |

## Table `dpdp_obligations`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `code` | `text` |  Unique |
| `section` | `text` |  Nullable |
| `title` | `text` |  |
| `description` | `text` |  Nullable |
| `severity` | `text` |  Nullable |
| `applies_to` | `_text` |  Nullable |
| `version` | `int4` |  Nullable |
| `effective_date` | `date` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |

## Table `compliance_controls`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `obligation_id` | `uuid` |  |
| `code` | `text` |  |
| `title` | `text` |  |
| `description` | `text` |  Nullable |
| `evidence_types` | `_text` |  Nullable |
| `automation_available` | `bool` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |

## Table `evidence_items`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `control_id` | `uuid` |  Nullable |
| `obligation_id` | `uuid` |  Nullable |
| `evidence_type` | `text` |  |
| `source_id` | `uuid` |  Nullable |
| `source_table` | `text` |  Nullable |
| `status` | `text` |  Nullable |
| `description` | `text` |  Nullable |
| `artifact_url` | `text` |  Nullable |
| `artifact_hash` | `text` |  Nullable |
| `valid_from` | `timestamptz` |  Nullable |
| `valid_until` | `timestamptz` |  Nullable |
| `collected_at` | `timestamptz` |  Nullable |
| `reviewed_at` | `timestamptz` |  Nullable |
| `reviewed_by` | `uuid` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |
| `updated_at` | `timestamptz` |  Nullable |

## Table `evidence_bundles`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `bundle_name` | `text` |  Nullable |
| `scope` | `text` |  Nullable |
| `period_start` | `date` |  Nullable |
| `period_end` | `date` |  Nullable |
| `evidence_ids` | `_uuid` |  Nullable |
| `missing_evidence` | `jsonb` |  Nullable |
| `generated_by` | `uuid` |  Nullable |
| `bundle_hash` | `text` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |
| `merkle_root` | `text` |  Nullable |

## Table `compliance_events`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `event_type` | `text` |  |
| `actor_id` | `uuid` |  Nullable |
| `actor_role` | `text` |  Nullable |
| `subject_type` | `text` |  Nullable |
| `subject_id` | `uuid` |  Nullable |
| `payload` | `jsonb` |  Nullable |
| `ip_address` | `inet` |  Nullable |
| `device_id` | `text` |  Nullable |
| `immutable` | `bool` |  Nullable |
| `occurred_at` | `timestamptz` |  Nullable |

## Table `rate_limits`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `ip_address` | `text` |  |
| `endpoint` | `text` |  |
| `attempt_count` | `int4` |  Nullable |
| `expires_at` | `timestamptz` |  |
| `created_at` | `timestamptz` |  Nullable |
| `updated_at` | `timestamptz` |  Nullable |

## Table `delivery_queues`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `queue_name` | `text` |  |
| `tenant_id` | `uuid` |  Nullable |
| `payload` | `jsonb` |  |
| `status` | `text` |  Nullable |
| `attempts` | `int4` |  Nullable |
| `next_retry_at` | `timestamptz` |  Nullable |
| `last_error` | `text` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |
| `updated_at` | `timestamptz` |  Nullable |
| `batch_id` | `uuid` |  Nullable |

## Table `remediation_tasks`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `title` | `text` |  |
| `description` | `text` |  Nullable |
| `priority` | `remediation_priority` |  |
| `status` | `remediation_status` |  |
| `assigned_to` | `uuid` |  Nullable |
| `due_date` | `timestamptz` |  Nullable |
| `linked_violation_code` | `text` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `vendors`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `name` | `text` |  |
| `category` | `text` |  Nullable |
| `website` | `text` |  Nullable |
| `data_residency` | `_text` |  Nullable |
| `dpa_status` | `text` |  Nullable |
| `dpa_expiry` | `date` |  Nullable |
| `risk_tier` | `text` |  Nullable |
| `security_certs` | `_text` |  Nullable |
| `last_reviewed_at` | `timestamptz` |  Nullable |
| `next_review_at` | `timestamptz` |  Nullable |
| `notes` | `text` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `processing_activities`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `vendor_id` | `uuid` |  Nullable |
| `name` | `text` |  |
| `purpose` | `text` |  Nullable |
| `data_categories` | `_text` |  Nullable |
| `legal_basis` | `text` |  Nullable |
| `retention_period_days` | `int4` |  Nullable |
| `is_cross_border` | `bool` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `dpdp_rules`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `code` | `text` |  Unique |
| `obligation_id` | `uuid` |  Nullable |
| `title` | `text` |  |
| `condition_description` | `text` |  Nullable |
| `condition_type` | `text` |  |
| `condition_config` | `jsonb` |  Nullable |
| `severity` | `text` |  |
| `violation_message_template` | `text` |  |
| `remediation_template` | `text` |  Nullable |
| `is_active` | `bool` |  Nullable |
| `version` | `int4` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |
| `legal_reviewed_at` | `timestamptz` |  Nullable |
| `reviewed_by` | `uuid` |  Nullable |

## Table `knowledge_nodes`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `node_type` | `text` |  |
| `ref_id` | `uuid` |  |
| `ref_table` | `text` |  |
| `label` | `text` |  |
| `properties` | `jsonb` |  Nullable |
| `confidence` | `float8` |  Nullable |
| `valid_from` | `timestamptz` |  Nullable |
| `valid_until` | `timestamptz` |  Nullable |
| `created_at` | `timestamptz` |  |

## Table `knowledge_edges`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `from_node_id` | `uuid` |  |
| `to_node_id` | `uuid` |  |
| `relationship` | `text` |  |
| `properties` | `jsonb` |  Nullable |
| `confidence` | `float8` |  Nullable |
| `created_at` | `timestamptz` |  |

## Table `scan_jobs`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `connector_type` | `text` |  |
| `connector_config` | `jsonb` |  Nullable |
| `status` | `text` |  Nullable |
| `total_files` | `int4` |  Nullable |
| `processed_files` | `int4` |  Nullable |
| `findings_count` | `int4` |  Nullable |
| `started_at` | `timestamptz` |  Nullable |
| `completed_at` | `timestamptz` |  Nullable |
| `error_message` | `text` |  Nullable |
| `created_at` | `timestamptz` |  |

## Table `compliance_snapshot_history`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `score` | `int4` |  |
| `breakdown` | `jsonb` |  Nullable |
| `recommendations` | `jsonb` |  Nullable |
| `created_at` | `timestamptz` |  |
| `snapshot_type` | `text` |  |

## Table `scanner_leads`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `website_url` | `text` |  |
| `email` | `text` |  Nullable |
| `score` | `int4` |  |
| `findings` | `jsonb` |  Nullable |
| `created_at` | `timestamptz` |  |

## Table `dpdp_nominees`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `data_principal_id` | `text` |  |
| `nominee_details` | `jsonb` |  |
| `status` | `text` |  |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `scanner_findings`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `source_type` | `text` |  |
| `source_uri` | `text` |  |
| `detected_class` | `text` |  |
| `confidence_score` | `numeric` |  |
| `status` | `text` |  |
| `reviewed_by` | `uuid` |  Nullable |
| `reviewed_at` | `timestamptz` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `breach_events`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `status` | `text` |  |
| `source` | `text` |  |
| `source_anomaly_event_id` | `uuid` |  Nullable |
| `description` | `text` |  |
| `severity` | `text` |  Nullable |
| `affected_pii_inventory_ids` | `_uuid` |  |
| `affected_principal_count` | `int4` |  Nullable |
| `detected_at` | `timestamptz` |  |
| `assessed_at` | `timestamptz` |  Nullable |
| `assessed_by` | `uuid` |  Nullable |
| `notified_at` | `timestamptz` |  Nullable |
| `notification_deadline` | `timestamptz` |  Nullable |
| `closed_at` | `timestamptz` |  Nullable |
| `closed_by` | `uuid` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `breach_notifications`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `breach_event_id` | `uuid` |  |
| `recipient_type` | `text` |  |
| `recipient_phone` | `text` |  Nullable |
| `channel` | `text` |  |
| `content` | `text` |  |
| `status` | `text` |  |
| `created_at` | `timestamptz` |  |

## Table `evidence_merkle_leaves`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `evidence_bundle_id` | `uuid` |  |
| `evidence_item_id` | `uuid` |  |
| `leaf_index` | `int4` |  |
| `leaf_hash` | `text` |  |
| `sibling_path` | `jsonb` |  |
| `created_at` | `timestamptz` |  |

## Table `tenant_api_keys`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `key_prefix` | `text` |  |
| `key_hash` | `text` |  Unique |
| `label` | `text` |  Nullable |
| `environment` | `text` |  |
| `status` | `text` |  |
| `created_by` | `uuid` |  Nullable |
| `last_used_at` | `timestamptz` |  Nullable |
| `created_at` | `timestamptz` |  |
| `revoked_at` | `timestamptz` |  Nullable |

## Table `copilot_query_cache`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `question_hash` | `text` |  |
| `intent` | `text` |  |
| `answer` | `text` |  |
| `context_used` | `jsonb` |  Nullable |
| `created_at` | `timestamptz` |  |
| `expires_at` | `timestamptz` |  |
| `flagged` | `bool` |  |
| `flag_reasons` | `_text` |  |

## Table `compliance_risk_alerts`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `metric` | `text` |  |
| `current_value` | `int4` |  |
| `projected_value` | `int4` |  |
| `slope_per_day` | `numeric` |  |
| `forecast_days` | `int4` |  |
| `data_point_count` | `int4` |  |
| `message` | `text` |  |
| `action_href` | `text` |  Nullable |
| `status` | `text` |  |
| `created_at` | `timestamptz` |  |
| `acknowledged_at` | `timestamptz` |  Nullable |
| `acknowledged_by` | `uuid` |  Nullable |
| `target_date` | `date` |  |
| `actual_value_at_target_date` | `int4` |  Nullable |
| `actual_checked_at` | `timestamptz` |  Nullable |

## Table `consent_send_batches`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `requested_by` | `uuid` |  Nullable |
| `channel` | `text` |  |
| `language_code` | `text` |  |
| `total_recipients` | `int4` |  |
| `sent_count` | `int4` |  |
| `failed_count` | `int4` |  |
| `status` | `text` |  |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Custom Types / Enums

### `anomaly_type`

`screenshot_attempt` | `screen_recording_attempt` | `unauthorized_access` | `bulk_download_attempt` | `suspicious_deletion` | `device_compromised` | `root_detected` | `unusual_location` | `multiple_devices`

### `client_category`

`kavach_app` | `non_kavach` | `pending_app`

### `consent_status`

`pending` | `granted` | `denied` | `expired` | `revoked`

### `file_source`

`whatsapp` | `whatsapp_business` | `whatsapp_documents` | `camera` | `screenshots` | `gallery` | `downloads` | `email_attachment` | `manual_upload` | `s3` | `gdrive` | `onedrive` | `postgres_connector` | `email_connector` | `tally`

### `grievance_status`

`OPEN` | `IN_PROGRESS` | `RESOLVED` | `CLOSED` | `OVERDUE`

### `industry_type`

`diagnostic_lab` | `hospital` | `real_estate` | `visa_agent` | `coaching_center` | `jewelry` | `nbfc` | `ecommerce` | `ca_firm` | `marriage_bureau` | `school` | `finance_company` | `automotive` | `other`

### `onboarding_type`

`self` | `ca_led` | `direct_enterprise`

### `pii_document_type`

`aadhaar` | `pan` | `passport` | `voter_id` | `driving_license` | `bank_statement` | `medical_report` | `insurance_card` | `student_id` | `biodata` | `address_proof` | `income_proof` | `phone_number` | `email_address` | `bulk_pii_list` | `other`

### `rbac_role`

`admin` | `manager` | `operator` | `viewer` | `blind_staff`

### `remediation_priority`

`low` | `medium` | `high` | `critical`

### `remediation_status`

`open` | `resolved`

### `severity_level`

`low` | `medium` | `high` | `critical`

### `user_role`

`super_admin` | `ca_partner` | `enterprise_owner` | `enterprise_manager` | `enterprise_staff` | `solo_owner`

### `user_type_v2`

`ca` | `staff` | `business_owner` | `solo`

### `whatsapp_direction`

`inbound` | `outbound`

### `whatsapp_status`

`queued` | `sent` | `delivered` | `read` | `failed`

## RLS Policies

### `scanner_leads`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Anon can insert scanner leads` | INSERT | public | PERMISSIVE | — | `true` |
| `Anon can view specific lead` | SELECT | public | PERMISSIVE | `true` | — |
| `Service role full access on scanner leads` | ALL | service_role | PERMISSIVE | `true` | `true` |

### `compliance_snapshot_history`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Service role can insert compliance history` | ALL | service_role | PERMISSIVE | `true` | `true` |
| `Users can view compliance history in their tenant` | SELECT | public | PERMISSIVE | `(tenant_id = ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |

### `dpdp_nominees`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Service role can manage all nominees` | ALL | service_role | PERMISSIVE | `true` | `true` |
| `Users can update nominees in their tenant` | UPDATE | public | PERMISSIVE | `(tenant_id = ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |
| `Users can view nominees in their tenant` | SELECT | public | PERMISSIVE | `(tenant_id = ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |

### `grievance_tickets`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Allow public grievance submission` | INSERT | public | PERMISSIVE | — | `true` |
| `Allow tenant to update their grievances` | UPDATE | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |
| `Allow tenant to view their grievances` | SELECT | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |

### `secure_links`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Tenant can create secure links` | INSERT | public | PERMISSIVE | — | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` |
| `Tenant can update their secure links` | UPDATE | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |
| `Tenant can view their secure links` | SELECT | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |

### `ca_partnerships`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `CAs view own partnerships` | SELECT | public | PERMISSIVE | `(ca_profile_id = auth.uid())` | — |
| `Owners view tenant partnerships` | SELECT | public | PERMISSIVE | `((client_tenant_id = get_user_tenant_id()) AND (get_user_role() = ANY (ARRAY['enterprise_owner'::user_role, 'solo_owner'::user_role])))` | — |
| `service_role_manages_partnerships` | ALL | service_role | PERMISSIVE | — | `true` |

### `pii_inventory`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Owners update PII` | UPDATE | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE ((profiles.id = auth.uid()) AND (profiles.role = ANY (ARRAY['enterprise_owner'::user_role, 'solo_owner'::user_role])))))` | — |
| `Users can upload PII` | INSERT | public | PERMISSIVE | — | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` |
| `ca_audit_access_mfa_required` | SELECT | authenticated | PERMISSIVE | `((EXISTS ( SELECT 1    FROM profiles   WHERE ((profiles.id = auth.uid()) AND (profiles.role = 'ca_partner'::user_role)))) AND (EXISTS ( SELECT 1    FROM ca_partnerships cp   WHERE ((cp.ca_profile_id = auth.uid()) AND (cp.client_tenant_id = pii_inventory.tenant_id) AND ((cp.status)::text = 'active'::text)))) AND has_valid_ca_access(tenant_id) AND is_mfa_verified())` | — |
| `data_principal_vault_access` | SELECT | public | PERMISSIVE | `((data_principal_phone)::text = (( SELECT profiles.phone    FROM profiles   WHERE (profiles.id = auth.uid())))::text)` | — |
| `pii_ca_department_scoped` | SELECT | authenticated | PERMISSIVE | `((EXISTS ( SELECT 1    FROM profiles   WHERE ((profiles.id = auth.uid()) AND (profiles.role = 'ca_partner'::user_role)))) AND ((( SELECT profiles.department_id    FROM profiles   WHERE (profiles.id = pii_inventory.uploaded_by)) IS NULL) OR (EXISTS ( SELECT 1    FROM ca_department_access cda   WHERE ((cda.ca_id = auth.uid()) AND (cda.department_id = ( SELECT profiles.department_id            FROM profiles           WHERE (profiles.id = pii_inventory.uploaded_by))))))) AND (EXISTS ( SELECT 1    FROM ca_partnerships cp   WHERE ((cp.ca_profile_id = auth.uid()) AND (cp.client_tenant_id = pii_inventory.tenant_id) AND ((cp.status)::text = 'active'::text)))) AND has_valid_ca_access(tenant_id))` | — |
| `pii_department_isolation` | SELECT | authenticated | PERMISSIVE | `(EXISTS ( SELECT 1    FROM profiles p   WHERE ((p.id = auth.uid()) AND (p.role = 'enterprise_staff'::user_role) AND (p.department_id IS NOT NULL) AND (p.department_id = ( SELECT profiles.department_id            FROM profiles           WHERE (profiles.id = pii_inventory.uploaded_by))))))` | — |
| `pii_owner_manager_full_access` | SELECT | authenticated | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE ((profiles.id = auth.uid()) AND (profiles.role = ANY (ARRAY['enterprise_owner'::user_role, 'solo_owner'::user_role, 'enterprise_manager'::user_role])))))` | — |
| `service_role_updates_pii` | UPDATE | service_role | PERMISSIVE | — | `true` |
| `staff_blind_vault_insert` | INSERT | authenticated | PERMISSIVE | — | `((tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE ((profiles.id = auth.uid()) AND (profiles.role = 'enterprise_staff'::user_role)))) AND (uploaded_by = auth.uid()))` |
| `staff_blind_vault_view_30min` | SELECT | authenticated | PERMISSIVE | `((( SELECT profiles.role    FROM profiles   WHERE (profiles.id = auth.uid())) = 'enterprise_staff'::user_role) AND (uploaded_by = auth.uid()) AND (created_at > (now() - '00:30:00'::interval)))` | — |
| `super_admin_mfa_required` | SELECT | authenticated | PERMISSIVE | `((( SELECT profiles.role    FROM profiles   WHERE (profiles.id = auth.uid())) = 'super_admin'::user_role) AND is_mfa_verified())` | — |

### `profiles`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `CAs view partner profiles` | SELECT | public | PERMISSIVE | `(tenant_id IN ( SELECT ca_partnerships.client_tenant_id    FROM ca_partnerships   WHERE ((ca_partnerships.ca_profile_id = auth.uid()) AND ((ca_partnerships.status)::text = 'active'::text))))` | — |
| `Owners update staff profiles` | UPDATE | public | PERMISSIVE | `((tenant_id = get_user_tenant_id()) AND (get_user_role() = ANY (ARRAY['enterprise_owner'::user_role, 'enterprise_manager'::user_role])))` | — |
| `Users update own profile` | UPDATE | public | PERMISSIVE | `(id = auth.uid())` | — |
| `Users view own profile` | SELECT | public | PERMISSIVE | `(id = auth.uid())` | — |
| `Users view tenant profiles` | SELECT | public | PERMISSIVE | `(tenant_id = get_user_tenant_id())` | — |
| `service_role_creates_profiles` | INSERT | service_role | PERMISSIVE | — | `true` |

### `tenants`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `CAs view partner tenants` | SELECT | public | PERMISSIVE | `(id IN ( SELECT ca_partnerships.client_tenant_id    FROM ca_partnerships   WHERE ((ca_partnerships.ca_profile_id = auth.uid()) AND ((ca_partnerships.status)::text = 'active'::text))))` | — |
| `Owners update own tenant` | UPDATE | public | PERMISSIVE | `(id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE ((profiles.id = auth.uid()) AND (profiles.role = ANY (ARRAY['enterprise_owner'::user_role, 'solo_owner'::user_role])))))` | — |
| `Users view own tenant` | SELECT | public | PERMISSIVE | `(id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |
| `service_role_creates_tenants` | INSERT | service_role | PERMISSIVE | — | `true` |

### `audit_access_requests`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `CAs manage own requests` | ALL | public | PERMISSIVE | `(ca_profile_id = auth.uid())` | — |
| `Owners manage tenant requests` | ALL | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE ((profiles.id = auth.uid()) AND (profiles.role = ANY (ARRAY['enterprise_owner'::user_role, 'solo_owner'::user_role])))))` | — |

### `anomaly_events`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Owners resolve anomalies` | UPDATE | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE ((profiles.id = auth.uid()) AND (profiles.role = ANY (ARRAY['enterprise_owner'::user_role, 'solo_owner'::user_role, 'enterprise_manager'::user_role])))))` | — |
| `View tenant anomalies` | SELECT | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |
| `service_role_creates_anomalies` | INSERT | service_role | PERMISSIVE | — | `true` |

### `consent_logs`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Allow anonymous consent logging` | INSERT | public | PERMISSIVE | — | `true` |
| `Allow service_role to view consent logs` | SELECT | public | PERMISSIVE | `(auth.role() = 'service_role'::text)` | — |
| `CAs view partner consent logs` | SELECT | public | PERMISSIVE | `(tenant_id IN ( SELECT ca_partnerships.client_tenant_id    FROM ca_partnerships   WHERE ((ca_partnerships.ca_profile_id = auth.uid()) AND ((ca_partnerships.status)::text = 'active'::text))))` | — |
| `Users view consent logs` | SELECT | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |
| `service_role_inserts_consent_logs` | INSERT | service_role | PERMISSIVE | — | `true` |

### `scanner_stats`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Owners view tenant stats` | SELECT | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE ((profiles.id = auth.uid()) AND (profiles.role = ANY (ARRAY['enterprise_owner'::user_role, 'solo_owner'::user_role, 'enterprise_manager'::user_role])))))` | — |
| `Users manage own stats` | ALL | public | PERMISSIVE | `(profile_id = auth.uid())` | — |
| `Users view own stats` | SELECT | public | PERMISSIVE | `(profile_id = auth.uid())` | — |

### `compliance_reports`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `CAs view partner reports` | SELECT | public | PERMISSIVE | `(tenant_id IN ( SELECT ca_partnerships.client_tenant_id    FROM ca_partnerships   WHERE ((ca_partnerships.ca_profile_id = auth.uid()) AND ((ca_partnerships.status)::text = 'active'::text))))` | — |
| `Users view tenant reports` | SELECT | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |
| `service_role_creates_reports` | INSERT | service_role | PERMISSIVE | — | `true` |

### `audit_ledger`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `audit_ledger_ca_access` | SELECT | authenticated | PERMISSIVE | `((EXISTS ( SELECT 1    FROM profiles   WHERE ((profiles.id = auth.uid()) AND (profiles.role = 'ca_partner'::user_role)))) AND (EXISTS ( SELECT 1    FROM ca_partnerships cp   WHERE ((cp.ca_profile_id = auth.uid()) AND (cp.client_tenant_id = audit_ledger.tenant_id) AND ((cp.status)::text = 'active'::text)))) AND has_valid_ca_access(tenant_id))` | — |
| `audit_ledger_deny_delete` | DELETE | authenticated, service_role | PERMISSIVE | `false` | — |
| `audit_ledger_deny_update` | UPDATE | authenticated, service_role | PERMISSIVE | `false` | `false` |
| `audit_ledger_owner_access` | SELECT | authenticated | PERMISSIVE | `is_tenant_owner(tenant_id)` | — |
| `audit_ledger_service_insert` | INSERT | service_role | PERMISSIVE | — | `true` |
| `compliance_report_super_admin` | SELECT | authenticated | PERMISSIVE | `((( SELECT profiles.role    FROM profiles   WHERE (profiles.id = auth.uid())) = 'super_admin'::user_role) AND is_mfa_verified())` | — |
| `super_admin_audit_mfa` | SELECT | authenticated | PERMISSIVE | `((( SELECT profiles.role    FROM profiles   WHERE (profiles.id = auth.uid())) = 'super_admin'::user_role) AND is_mfa_verified())` | — |

### `upload_links`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `upload_links_tenant_access` | ALL | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |

### `erasure_requests`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `erasure_ca_audit_access` | SELECT | authenticated | PERMISSIVE | `((EXISTS ( SELECT 1    FROM profiles   WHERE ((profiles.id = auth.uid()) AND (profiles.role = 'ca_partner'::user_role)))) AND (EXISTS ( SELECT 1    FROM ca_partnerships cp   WHERE ((cp.ca_profile_id = auth.uid()) AND (cp.client_tenant_id = erasure_requests.tenant_id) AND ((cp.status)::text = 'active'::text)))) AND has_valid_ca_access(tenant_id))` | — |
| `erasure_fiduciary_access` | ALL | authenticated | PERMISSIVE | `((data_fiduciary_id = auth.uid()) OR is_tenant_owner(tenant_id))` | — |

### `compliance_risk_alerts`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Service role manages risk alerts` | ALL | service_role | PERMISSIVE | `true` | `true` |
| `Tenant admins acknowledge own risk alerts` | UPDATE | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE ((profiles.id = auth.uid()) AND (profiles.role = ANY (ARRAY['enterprise_owner'::user_role, 'enterprise_manager'::user_role, 'solo_owner'::user_role, 'super_admin'::user_role])))))` | — |
| `Tenant admins view own risk alerts` | SELECT | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE ((profiles.id = auth.uid()) AND (profiles.role = ANY (ARRAY['enterprise_owner'::user_role, 'enterprise_manager'::user_role, 'solo_owner'::user_role, 'super_admin'::user_role])))))` | — |

### `staff_activity_log`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `staff_activity_ca_view` | SELECT | public | PERMISSIVE | `((ca_id = auth.uid()) OR (tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE ((profiles.id = auth.uid()) AND (profiles.user_type = 'ca'::text)))))` | — |
| `staff_activity_own` | SELECT | public | PERMISSIVE | `(staff_id = auth.uid())` | — |

### `access_requests`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `access_requests_owner_respond` | UPDATE | authenticated | PERMISSIVE | `(owner_id = auth.uid())` | `(owner_id = auth.uid())` |
| `access_requests_requester_create` | INSERT | authenticated | PERMISSIVE | — | `(requester_id = auth.uid())` |
| `access_requests_requester_view` | SELECT | authenticated | PERMISSIVE | `((requester_id = auth.uid()) OR (owner_id = auth.uid()))` | — |

### `audit_logs`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `audit_logs_tenant_isolation` | SELECT | public | PERMISSIVE | `((tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid()))) OR (actor_id = auth.uid()))` | — |

### `enterprise_departments`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `departments_tenant_policy` | SELECT | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |

### `department_invite_codes`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `invite_codes_policy` | SELECT | public | PERMISSIVE | `(department_id IN ( SELECT ed.id    FROM (enterprise_departments ed      JOIN profiles p ON ((p.tenant_id = ed.tenant_id)))   WHERE ((p.id = auth.uid()) AND (p.role = ANY (ARRAY['enterprise_owner'::user_role, 'enterprise_manager'::user_role])))))` | — |

### `whatsapp_messages`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `whatsapp_tenant_policy` | SELECT | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |

### `ca_access_logs`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `ca_access_owner_policy` | SELECT | public | PERMISSIVE | `(client_tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE ((profiles.id = auth.uid()) AND (profiles.role = ANY (ARRAY['enterprise_owner'::user_role, 'solo_owner'::user_role])))))` | — |

### `twofa_challenge_log`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `twofa_own_policy` | ALL | public | PERMISSIVE | `(profile_id = auth.uid())` | — |

### `otp_sessions`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Service role only` | ALL | public | PERMISSIVE | `(auth.role() = 'service_role'::text)` | — |

### `newsletter_subscriptions`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Allow anonymous subscription` | INSERT | public | PERMISSIVE | — | `true` |
| `Allow service_role to view subscriptions` | SELECT | public | PERMISSIVE | `(auth.role() = 'service_role'::text)` | — |

### `sla_rules`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `SLA rules are viewable by all authenticated users` | SELECT | authenticated | PERMISSIVE | `true` | — |

### `data_principals`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Edge functions can manage data_principals` | ALL | service_role | PERMISSIVE | `true` | `true` |

### `purpose_catalog`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Public read for purpose_catalog` | SELECT | public | PERMISSIVE | `true` | — |

### `consent_templates`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Public read for consent_templates` | SELECT | public | PERMISSIVE | `true` | — |

### `tenant_settings`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Public can view tenant branding` | SELECT | public | PERMISSIVE | `true` | — |
| `Tenants can insert their own settings` | INSERT | public | PERMISSIVE | — | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` |
| `Tenants can update their own settings` | UPDATE | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |

### `rate_limits`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `rate_limits_service_role` | ALL | public | PERMISSIVE | `(auth.role() = 'service_role'::text)` | — |

### `dpdp_obligations`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `obligations_read_all` | SELECT | public | PERMISSIVE | `true` | — |

### `compliance_controls`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `controls_read_all` | SELECT | public | PERMISSIVE | `true` | — |

### `evidence_items`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `evidence_items_tenant` | SELECT | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |

### `delivery_queues`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `delivery_queues_service_role` | ALL | public | PERMISSIVE | `(auth.role() = 'service_role'::text)` | — |
| `delivery_queues_tenant_select` | SELECT | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |
| `delivery_queues_tenant_update` | UPDATE | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` |

### `compliance_events`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `compliance_events_tenant` | SELECT | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |

### `evidence_bundles`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `evidence_bundles_tenant` | SELECT | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |

### `remediation_tasks`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Service role can manage all tasks` | ALL | service_role | PERMISSIVE | `true` | `true` |
| `Users can update tasks in their tenant` | UPDATE | public | PERMISSIVE | `(tenant_id = ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |
| `Users can view tasks in their tenant` | SELECT | public | PERMISSIVE | `(tenant_id = ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |

### `vendors`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Service role can manage all vendors` | ALL | service_role | PERMISSIVE | `true` | `true` |
| `Users can manage vendors in their tenant` | ALL | public | PERMISSIVE | `(tenant_id = ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | `(tenant_id = ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` |
| `Users can view vendors in their tenant` | SELECT | public | PERMISSIVE | `(tenant_id = ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |

### `processing_activities`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Service role can manage all processing activities` | ALL | service_role | PERMISSIVE | `true` | `true` |
| `Users can manage processing activities in their tenant` | ALL | public | PERMISSIVE | `(tenant_id = ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | `(tenant_id = ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` |
| `Users can view processing activities in their tenant` | SELECT | public | PERMISSIVE | `(tenant_id = ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |

### `knowledge_nodes`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Service role can manage all graph nodes` | ALL | service_role | PERMISSIVE | `true` | `true` |
| `Users can view graph nodes in their tenant` | SELECT | public | PERMISSIVE | `(tenant_id = ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |

### `knowledge_edges`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Service role can manage all graph edges` | ALL | service_role | PERMISSIVE | `true` | `true` |
| `Users can view graph edges in their tenant` | SELECT | public | PERMISSIVE | `(tenant_id = ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |

### `scan_jobs`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Service role can manage all scan_jobs` | ALL | service_role | PERMISSIVE | `true` | `true` |
| `Users can manage scan_jobs in their tenant` | ALL | public | PERMISSIVE | `(tenant_id = ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | `(tenant_id = ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` |

### `dpdp_rules`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Anyone can view active rules` | SELECT | public | PERMISSIVE | `(is_active = true)` | — |

### `copilot_query_cache`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Service role manages copilot cache` | ALL | service_role | PERMISSIVE | `true` | `true` |
| `Tenant members view own cached answers` | SELECT | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |

### `authenticator_sessions`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `auth_sessions_own_user` | ALL | public | PERMISSIVE | `(user_id = auth.uid())` | — |

### `scanner_findings`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Service role can manage all scanner findings` | ALL | service_role | PERMISSIVE | `true` | `true` |
| `Users can update scanner findings in their tenant` | UPDATE | public | PERMISSIVE | `(tenant_id = ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |
| `Users can view scanner findings in their tenant` | SELECT | public | PERMISSIVE | `(tenant_id = ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |

### `breach_events`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Service role manages breach events` | ALL | service_role | PERMISSIVE | `true` | `true` |
| `Tenant admins view own breach events` | SELECT | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE ((profiles.id = auth.uid()) AND (profiles.role = ANY (ARRAY['enterprise_owner'::user_role, 'enterprise_manager'::user_role, 'solo_owner'::user_role, 'super_admin'::user_role])))))` | — |

### `breach_notifications`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Service role manages breach notifications` | ALL | service_role | PERMISSIVE | `true` | `true` |
| `Tenant admins view own breach notifications` | SELECT | public | PERMISSIVE | `(breach_event_id IN ( SELECT breach_events.id    FROM breach_events   WHERE (breach_events.tenant_id IN ( SELECT profiles.tenant_id            FROM profiles           WHERE ((profiles.id = auth.uid()) AND (profiles.role = ANY (ARRAY['enterprise_owner'::user_role, 'enterprise_manager'::user_role, 'solo_owner'::user_role, 'super_admin'::user_role])))))))` | — |

### `evidence_merkle_leaves`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `evidence_merkle_leaves_service_role` | ALL | service_role | PERMISSIVE | `true` | `true` |
| `evidence_merkle_leaves_tenant` | SELECT | public | PERMISSIVE | `(evidence_bundle_id IN ( SELECT evidence_bundles.id    FROM evidence_bundles   WHERE (evidence_bundles.tenant_id IN ( SELECT profiles.tenant_id            FROM profiles           WHERE (profiles.id = auth.uid())))))` | — |

### `tenant_api_keys`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Service role manages API keys` | ALL | service_role | PERMISSIVE | `true` | `true` |
| `Tenant admins view own API keys` | SELECT | public | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE ((profiles.id = auth.uid()) AND (profiles.role = ANY (ARRAY['enterprise_owner'::user_role, 'enterprise_manager'::user_role, 'solo_owner'::user_role, 'super_admin'::user_role])))))` | — |

### `consent_artifacts`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `consent_ca_approved_access` | SELECT | authenticated | PERMISSIVE | `((EXISTS ( SELECT 1    FROM profiles   WHERE ((profiles.id = auth.uid()) AND (profiles.role = 'ca_partner'::user_role)))) AND (EXISTS ( SELECT 1    FROM ca_partnerships cp   WHERE ((cp.ca_profile_id = auth.uid()) AND (cp.client_tenant_id = consent_artifacts.tenant_id) AND ((cp.status)::text = 'active'::text)))) AND has_valid_ca_access(tenant_id))` | — |
| `consent_tenant_access` | SELECT | authenticated | PERMISSIVE | `(tenant_id IN ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |
| `super_admin_consent_mfa` | SELECT | authenticated | PERMISSIVE | `((( SELECT profiles.role    FROM profiles   WHERE (profiles.id = auth.uid())) = 'super_admin'::user_role) AND is_mfa_verified())` | — |

### `consent_send_batches`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Service role can manage all consent batches` | ALL | service_role | PERMISSIVE | `true` | `true` |
| `Users can view consent batches in their tenant` | SELECT | public | PERMISSIVE | `(tenant_id = ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |

### `rights_requests`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Tenants can update their own rights requests` | UPDATE | authenticated | PERMISSIVE | `(tenant_id = ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |
| `Tenants can view their own rights requests` | SELECT | authenticated | PERMISSIVE | `(tenant_id = ( SELECT profiles.tenant_id    FROM profiles   WHERE (profiles.id = auth.uid())))` | — |

