/// Platform S5.1 — Billing + Entitlements models
import 'package:flutter_riverpod/flutter_riverpod.dart';

// ─── Enums ───────────────────────────────────────────────────────────────────

enum BillingPeriod { monthly, annual }

enum SubscriptionStatus {
  trialing,
  active,
  pastDue,
  cancelled,
  suspended,
  paused,
  expired,
}

enum PaymentStatus {
  pending,
  authorized,
  captured,
  failed,
  refunded,
  partiallyRefunded,
}

enum DunningStage {
  gracePeriod,
  firstReminder,
  secondReminder,
  finalNotice,
  suspended,
}

enum CheckoutMode { web, eMandate, upiAutopay }

enum GstCategory { cgst, sgst, igst, exempt }

enum ProrationAction { upgrade, downgrade, cancelImmediate, cancelEndOfPeriod }

enum RefundReason {
  cancellation,
  billingError,
  serviceIssue,
  duplicateCharge,
  other,
}

enum MeterWarningLevel { approachingLimit, atLimit, overLimit, reset }

enum OrgTrialStatus { pending, approved, rejected }

// ─── Models ──────────────────────────────────────────────────────────────────

class Subscription {
  final String id;
  final String workspaceId;
  final String plan;
  final BillingPeriod period;
  final SubscriptionStatus status;
  final CheckoutMode checkoutMode;
  final DateTime? trialEndsAt;
  final DateTime currentPeriodStart;
  final DateTime currentPeriodEnd;
  final DateTime? cancelledAt;
  final DateTime createdAt;
  final DateTime updatedAt;

  const Subscription({
    required this.id,
    required this.workspaceId,
    required this.plan,
    required this.period,
    required this.status,
    required this.checkoutMode,
    this.trialEndsAt,
    required this.currentPeriodStart,
    required this.currentPeriodEnd,
    this.cancelledAt,
    required this.createdAt,
    required this.updatedAt,
  });

  bool get isActive => status == SubscriptionStatus.active;
  bool get isTrial => status == SubscriptionStatus.trialing;
  bool get isPastDue => status == SubscriptionStatus.pastDue;
  bool get canUpgrade =>
      status == SubscriptionStatus.active ||
      status == SubscriptionStatus.trialing;

  factory Subscription.fromJson(Map<String, dynamic> json) {
    return Subscription(
      id: json['id'] as String,
      workspaceId: json['workspace_id'] as String,
      plan: json['plan'] as String,
      period: BillingPeriod.values.firstWhere(
        (e) => e.name == json['period'],
        orElse: () => BillingPeriod.monthly,
      ),
      status: SubscriptionStatus.values.firstWhere(
        (e) => e.name == json['status'],
        orElse: () => SubscriptionStatus.expired,
      ),
      checkoutMode: CheckoutMode.values.firstWhere(
        (e) => e.name == json['checkout_mode'],
        orElse: () => CheckoutMode.web,
      ),
      trialEndsAt: json['trial_ends_at'] != null
          ? DateTime.parse(json['trial_ends_at'] as String)
          : null,
      currentPeriodStart:
          DateTime.parse(json['current_period_start'] as String),
      currentPeriodEnd: DateTime.parse(json['current_period_end'] as String),
      cancelledAt: json['cancelled_at'] != null
          ? DateTime.parse(json['cancelled_at'] as String)
          : null,
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: DateTime.parse(json['updated_at'] as String),
    );
  }
}

class Payment {
  final String id;
  final String workspaceId;
  final String subscriptionId;
  final int amountPaise;
  final String currency;
  final PaymentStatus status;
  final String? razorpayPaymentId;
  final String? razorpayOrderId;
  final RefundReason? refundReason;
  final DateTime createdAt;
  final DateTime updatedAt;

  const Payment({
    required this.id,
    required this.workspaceId,
    required this.subscriptionId,
    required this.amountPaise,
    required this.currency,
    required this.status,
    this.razorpayPaymentId,
    this.razorpayOrderId,
    this.refundReason,
    required this.createdAt,
    required this.updatedAt,
  });

  bool get isSuccessful => status == PaymentStatus.captured;
  bool get isRefundable =>
      status == PaymentStatus.captured ||
      status == PaymentStatus.authorized;

  factory Payment.fromJson(Map<String, dynamic> json) {
    return Payment(
      id: json['id'] as String,
      workspaceId: json['workspace_id'] as String,
      subscriptionId: json['subscription_id'] as String,
      amountPaise: json['amount_paise'] as int,
      currency: json['currency'] as String,
      status: PaymentStatus.values.firstWhere(
        (e) => e.name == json['status'],
        orElse: () => PaymentStatus.failed,
      ),
      razorpayPaymentId: json['razorpay_payment_id'] as String?,
      razorpayOrderId: json['razorpay_order_id'] as String?,
      refundReason: json['refund_reason'] != null
          ? RefundReason.values.firstWhere(
              (e) => e.name == json['refund_reason'],
              orElse: () => RefundReason.other,
            )
          : null,
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: DateTime.parse(json['updated_at'] as String),
    );
  }
}

class Invoice {
  final String id;
  final String workspaceId;
  final String subscriptionId;
  final String? paymentId;
  final int amountPaise;
  final GstDetails? gstDetails;
  final DateTime periodStart;
  final DateTime periodEnd;
  final DateTime dueDate;
  final DateTime? paidAt;
  final DateTime createdAt;

  const Invoice({
    required this.id,
    required this.workspaceId,
    required this.subscriptionId,
    this.paymentId,
    required this.amountPaise,
    this.gstDetails,
    required this.periodStart,
    required this.periodEnd,
    required this.dueDate,
    this.paidAt,
    required this.createdAt,
  });

  bool get isPaid => paidAt != null;
  bool get isOverdue => !isPaid && DateTime.now().isAfter(dueDate);

  factory Invoice.fromJson(Map<String, dynamic> json) {
    return Invoice(
      id: json['id'] as String,
      workspaceId: json['workspace_id'] as String,
      subscriptionId: json['subscription_id'] as String,
      paymentId: json['payment_id'] as String?,
      amountPaise: json['amount_paise'] as int,
      gstDetails: json['gst_details'] != null
          ? GstDetails.fromJson(json['gst_details'] as Map<String, dynamic>)
          : null,
      periodStart: DateTime.parse(json['period_start'] as String),
      periodEnd: DateTime.parse(json['period_end'] as String),
      dueDate: DateTime.parse(json['due_date'] as String),
      paidAt: json['paid_at'] != null
          ? DateTime.parse(json['paid_at'] as String)
          : null,
      createdAt: DateTime.parse(json['created_at'] as String),
    );
  }
}

class GstDetails {
  final String gstin;
  final GstCategory category;
  final int cgstPaise;
  final int sgstPaise;
  final int igstPaise;
  final int totalTaxPaise;

  const GstDetails({
    required this.gstin,
    required this.category,
    required this.cgstPaise,
    required this.sgstPaise,
    required this.igstPaise,
    required this.totalTaxPaise,
  });

  factory GstDetails.fromJson(Map<String, dynamic> json) {
    return GstDetails(
      gstin: json['gstin'] as String,
      category: GstCategory.values.firstWhere(
        (e) => e.name == json['category'],
        orElse: () => GstCategory.exempt,
      ),
      cgstPaise: json['cgst_paise'] as int,
      sgstPaise: json['sgst_paise'] as int,
      igstPaise: json['igst_paise'] as int,
      totalTaxPaise: json['total_tax_paise'] as int,
    );
  }
}

class DunningState {
  final String id;
  final String workspaceId;
  final String subscriptionId;
  final DunningStage stage;
  final int attempts;
  final DateTime? nextRetryAt;
  final DateTime startedAt;
  final DateTime? resolvedAt;

  const DunningState({
    required this.id,
    required this.workspaceId,
    required this.subscriptionId,
    required this.stage,
    required this.attempts,
    this.nextRetryAt,
    required this.startedAt,
    this.resolvedAt,
  });

  bool get isGracePeriod => stage == DunningStage.gracePeriod;
  bool get isSuspended => stage == DunningStage.suspended;

  factory DunningState.fromJson(Map<String, dynamic> json) {
    return DunningState(
      id: json['id'] as String,
      workspaceId: json['workspace_id'] as String,
      subscriptionId: json['subscription_id'] as String,
      stage: DunningStage.values.firstWhere(
        (e) => e.name == json['stage'],
        orElse: () => DunningStage.gracePeriod,
      ),
      attempts: json['attempts'] as int,
      nextRetryAt: json['next_retry_at'] != null
          ? DateTime.parse(json['next_retry_at'] as String)
          : null,
      startedAt: DateTime.parse(json['started_at'] as String),
      resolvedAt: json['resolved_at'] != null
          ? DateTime.parse(json['resolved_at'] as String)
          : null,
    );
  }
}

class MeterWarning {
  final String id;
  final String workspaceId;
  final String metric;
  final MeterWarningLevel level;
  final int currentUsage;
  final int limitValue;
  final bool acknowledged;
  final DateTime createdAt;

  const MeterWarning({
    required this.id,
    required this.workspaceId,
    required this.metric,
    required this.level,
    required this.currentUsage,
    required this.limitValue,
    required this.acknowledged,
    required this.createdAt,
  });

  bool get isOverLimit => level == MeterWarningLevel.overLimit;
  bool get isApproaching => level == MeterWarningLevel.approachingLimit;

  factory MeterWarning.fromJson(Map<String, dynamic> json) {
    return MeterWarning(
      id: json['id'] as String,
      workspaceId: json['workspace_id'] as String,
      metric: json['metric'] as String,
      level: MeterWarningLevel.values.firstWhere(
        (e) => e.name == json['level'],
        orElse: () => MeterWarningLevel.approachingLimit,
      ),
      currentUsage: json['current_usage'] as int,
      limitValue: json['limit_value'] as int,
      acknowledged: json['acknowledged'] as bool,
      createdAt: DateTime.parse(json['created_at'] as String),
    );
  }
}

// ─── Riverpod Providers ──────────────────────────────────────────────────────

final subscriptionProvider = StateProvider<Subscription?>((ref) => null);
final paymentsProvider = StateProvider<List<Payment>>((ref) => []);
final invoicesProvider = StateProvider<List<Invoice>>((ref) => []);
final dunningStateProvider = StateProvider<DunningState?>((ref) => null);
final meterWarningsProvider = StateProvider<List<MeterWarning>>((ref) => []);
