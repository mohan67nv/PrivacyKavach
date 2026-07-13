/// Platform S4.1 — CA Firm Console Riverpod resolvers
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'ca_console_model.dart';

// ─── Client Notifier ─────────────────────────────────────────────────────────

class ClientNotifier extends StateNotifier<List<ClientProfile>> {
  ClientNotifier() : super([]);

  void setClients(List<ClientProfile> clients) => state = clients;

  void onboard(ClientProfile client) => state = [...state, client];

  void offboard(String clientId) {
    state = [
      for (final c in state)
        if (c.id == clientId)
          ClientProfile(
            id: c.id,
            workspaceId: c.workspaceId,
            name: c.name,
            status: ClientStatus.offboarded,
            taxCategories: c.taxCategories,
            assignedStaffId: c.assignedStaffId,
            vaultBoundary: c.vaultBoundary,
          )
        else
          c,
    ];
  }

  void suspend(String clientId) {
    state = [
      for (final c in state)
        if (c.id == clientId)
          ClientProfile(
            id: c.id,
            workspaceId: c.workspaceId,
            name: c.name,
            status: ClientStatus.suspended,
            taxCategories: c.taxCategories,
            assignedStaffId: c.assignedStaffId,
            vaultBoundary: c.vaultBoundary,
          )
        else
          c,
    ];
  }

  List<ClientProfile> get activeClients =>
      state.where((c) => c.isActive).toList();
}

final clientProvider =
    StateNotifierProvider<ClientNotifier, List<ClientProfile>>(
  (ref) => ClientNotifier(),
);

// ─── Assignment Notifier ─────────────────────────────────────────────────────

class AssignmentNotifier extends StateNotifier<List<Assignment>> {
  AssignmentNotifier() : super([]);

  void setAssignments(List<Assignment> assignments) => state = assignments;

  void add(Assignment assignment) => state = [...state, assignment];

  void complete(String assignmentId) {
    state = [
      for (final a in state)
        if (a.id == assignmentId)
          Assignment(
            id: a.id,
            workspaceId: a.workspaceId,
            clientId: a.clientId,
            staffId: a.staffId,
            taxCategory: a.taxCategory,
            status: AssignmentStatus.completed,
            priority: a.priority,
            title: a.title,
            dueDate: a.dueDate,
            completedAt: DateTime.now(),
          )
        else
          a,
    ];
  }

  void cancel(String assignmentId) {
    state = [
      for (final a in state)
        if (a.id == assignmentId)
          Assignment(
            id: a.id,
            workspaceId: a.workspaceId,
            clientId: a.clientId,
            staffId: a.staffId,
            taxCategory: a.taxCategory,
            status: AssignmentStatus.cancelled,
            priority: a.priority,
            title: a.title,
            dueDate: a.dueDate,
          )
        else
          a,
    ];
  }

  List<Assignment> forClient(String clientId) =>
      state.where((a) => a.clientId == clientId).toList();

  List<Assignment> get overdue => state.where((a) => a.isOverdue).toList();

  List<Assignment> get urgent => state.where((a) => a.isUrgent).toList();
}

final assignmentProvider =
    StateNotifierProvider<AssignmentNotifier, List<Assignment>>(
  (ref) => AssignmentNotifier(),
);

// ─── Deadline Notifier ───────────────────────────────────────────────────────

class DeadlineNotifier extends StateNotifier<List<Deadline>> {
  DeadlineNotifier() : super([]);

  void setDeadlines(List<Deadline> deadlines) => state = deadlines;

  void add(Deadline deadline) => state = [...state, deadline];

  List<Deadline> get overdue => state.where((d) => d.isOverdue).toList();

  List<Deadline> get dueSoon => state.where((d) => d.isDueSoon).toList();

  List<Deadline> get statutory => state.where((d) => d.isStatutory).toList();
}

final deadlineProvider =
    StateNotifierProvider<DeadlineNotifier, List<Deadline>>(
  (ref) => DeadlineNotifier(),
);
