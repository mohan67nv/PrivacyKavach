/// Platform S5.1 — Billing + Entitlements · Flutter unit tests
import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/features/billing/billing_model.dart';

void main() {
  // ─── Enum tests ──────────────────────────────────────────────────────────

  test('BillingPeriod has 2 values', () {
    expect(BillingPeriod.values.length, 2);
  });

  test('SubscriptionStatus has 7 values', () {
    expect(SubscriptionStatus.values.length, 7);
  });

  test('PaymentStatus has 6 values', () {
    expect(PaymentStatus.values.length, 6);
  });

  test('DunningStage has 5 values', () {
    expect(DunningStage.values.length, 5);
  });

  test('CheckoutMode has 3 values', () {
    expect(CheckoutMode.values.length, 3);
  });

  test('GstCategory has 4 values', () {
    expect(GstCategory.values.length, 4);
  });

  test('ProrationAction has 4 values', () {
    expect(ProrationAction.values.length, 4);
  });

  test('RefundReason has 5 values', () {
    expect(RefundReason.values.length, 5);
  });

  test('MeterWarningLevel has 4 values', () {
    expect(MeterWarningLevel.values.length, 4);
  });

  test('OrgTrialStatus has 3 values', () {
    expect(OrgTrialStatus.values.length, 3);
  });

  // ─── Subscription computed properties ────────────────────────────────────

  test('Subscription.isActive', () {
    final sub = _makeSubscription(SubscriptionStatus.active);
    expect(sub.isActive, true);
    expect(sub.isTrial, false);
  });

  test('Subscription.isTrial', () {
    final sub = _makeSubscription(SubscriptionStatus.trialing);
    expect(sub.isTrial, true);
    expect(sub.isActive, false);
  });

  test('Subscription.isPastDue', () {
    final sub = _makeSubscription(SubscriptionStatus.pastDue);
    expect(sub.isPastDue, true);
  });

  test('Subscription.canUpgrade for active', () {
    final sub = _makeSubscription(SubscriptionStatus.active);
    expect(sub.canUpgrade, true);
  });

  test('Subscription.canUpgrade for suspended is false', () {
    final sub = _makeSubscription(SubscriptionStatus.suspended);
    expect(sub.canUpgrade, false);
  });

  // ─── Payment computed properties ─────────────────────────────────────────

  test('Payment.isSuccessful', () {
    final p = _makePayment(PaymentStatus.captured);
    expect(p.isSuccessful, true);
  });

  test('Payment.isRefundable for captured', () {
    final p = _makePayment(PaymentStatus.captured);
    expect(p.isRefundable, true);
  });

  test('Payment.isRefundable for failed is false', () {
    final p = _makePayment(PaymentStatus.failed);
    expect(p.isRefundable, false);
  });

  // ─── Invoice computed properties ─────────────────────────────────────────

  test('Invoice.isPaid', () {
    final inv = _makeInvoice(paidAt: DateTime(2026, 1, 15));
    expect(inv.isPaid, true);
    expect(inv.isOverdue, false);
  });

  test('Invoice.isOverdue', () {
    final inv = _makeInvoice(
      dueDate: DateTime(2020, 1, 1),
      paidAt: null,
    );
    expect(inv.isOverdue, true);
  });

  // ─── DunningState computed properties ────────────────────────────────────

  test('DunningState.isGracePeriod', () {
    final d = _makeDunning(DunningStage.gracePeriod);
    expect(d.isGracePeriod, true);
    expect(d.isSuspended, false);
  });

  test('DunningState.isSuspended', () {
    final d = _makeDunning(DunningStage.suspended);
    expect(d.isSuspended, true);
  });

  // ─── MeterWarning computed properties ────────────────────────────────────

  test('MeterWarning.isOverLimit', () {
    final m = _makeMeterWarning(MeterWarningLevel.overLimit);
    expect(m.isOverLimit, true);
    expect(m.isApproaching, false);
  });

  test('MeterWarning.isApproaching', () {
    final m = _makeMeterWarning(MeterWarningLevel.approachingLimit);
    expect(m.isApproaching, true);
  });
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

Subscription _makeSubscription(SubscriptionStatus status) {
  return Subscription(
    id: 'sub-1',
    workspaceId: 'ws-1',
    plan: 'pro',
    period: BillingPeriod.monthly,
    status: status,
    checkoutMode: CheckoutMode.web,
    currentPeriodStart: DateTime(2026, 1, 1),
    currentPeriodEnd: DateTime(2026, 2, 1),
    createdAt: DateTime(2026, 1, 1),
    updatedAt: DateTime(2026, 1, 1),
  );
}

Payment _makePayment(PaymentStatus status) {
  return Payment(
    id: 'pay-1',
    workspaceId: 'ws-1',
    subscriptionId: 'sub-1',
    amountPaise: 99900,
    currency: 'INR',
    status: status,
    createdAt: DateTime(2026, 1, 1),
    updatedAt: DateTime(2026, 1, 1),
  );
}

Invoice _makeInvoice({DateTime? dueDate, DateTime? paidAt}) {
  return Invoice(
    id: 'inv-1',
    workspaceId: 'ws-1',
    subscriptionId: 'sub-1',
    amountPaise: 99900,
    periodStart: DateTime(2026, 1, 1),
    periodEnd: DateTime(2026, 2, 1),
    dueDate: dueDate ?? DateTime(2026, 2, 15),
    paidAt: paidAt,
    createdAt: DateTime(2026, 1, 1),
  );
}

DunningState _makeDunning(DunningStage stage) {
  return DunningState(
    id: 'dun-1',
    workspaceId: 'ws-1',
    subscriptionId: 'sub-1',
    stage: stage,
    attempts: 1,
    startedAt: DateTime(2026, 1, 1),
  );
}

MeterWarning _makeMeterWarning(MeterWarningLevel level) {
  return MeterWarning(
    id: 'mw-1',
    workspaceId: 'ws-1',
    metric: 'ai_analysis',
    level: level,
    currentUsage: 450,
    limitValue: 500,
    acknowledged: false,
    createdAt: DateTime(2026, 1, 1),
  );
}
