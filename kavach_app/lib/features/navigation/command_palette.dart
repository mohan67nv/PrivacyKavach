import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/theme/design_tokens.dart';
import 'nav_model.dart';
import 'nav_resolver.dart';

// ─── Command Palette ─────────────────────────────────────────────────────────

/// Shows the command palette as a modal bottom sheet.
///
/// Call this from a keyboard shortcut handler (Cmd+K / Ctrl+K) or
/// from any action button that should open the palette.
void showCommandPalette(BuildContext context) {
  showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    backgroundColor: Colors.transparent,
    builder: (_) => const _CommandPaletteSheet(),
  );
}

// ─── Sheet Widget ────────────────────────────────────────────────────────────

class _CommandPaletteSheet extends ConsumerStatefulWidget {
  const _CommandPaletteSheet();

  @override
  ConsumerState<_CommandPaletteSheet> createState() =>
      _CommandPaletteSheetState();
}

class _CommandPaletteSheetState extends ConsumerState<_CommandPaletteSheet> {
  final _controller = TextEditingController();
  final _focusNode = FocusNode();
  String _query = '';

  @override
  void initState() {
    super.initState();
    // Auto-focus the search field when the palette opens
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _focusNode.requestFocus();
    });
  }

  @override
  void dispose() {
    _controller.dispose();
    _focusNode.dispose();
    super.dispose();
  }

  void _onQueryChanged(String value) {
    setState(() => _query = value);
  }

  void _executeCommand(BuildContext context, Command command) {
    Navigator.of(context).pop(); // close the palette
    if (command.category == CommandCategory.navigate ||
        command.category == CommandCategory.action ||
        command.category == CommandCategory.setting) {
      context.push(command.action);
    }
  }

  @override
  Widget build(BuildContext context) {
    final commands = ref.watch(searchCommandsProvider(_query));
    final theme = Theme.of(context);
    final bottomInset = MediaQuery.of(context).viewInsets.bottom;

    return Padding(
      padding: EdgeInsets.only(bottom: bottomInset),
      child: DraggableScrollableSheet(
        initialChildSize: 0.6,
        minChildSize: 0.3,
        maxChildSize: 0.85,
        builder: (context, scrollController) {
          return Container(
            decoration: BoxDecoration(
              color: theme.scaffoldBackgroundColor,
              borderRadius: const BorderRadius.only(
                topLeft: Radius.circular(Radii.lg),
                topRight: Radius.circular(Radii.lg),
              ),
            ),
            child: Column(
              children: [
                // Drag handle
                Padding(
                  padding: const EdgeInsets.only(top: Spacing.sm),
                  child: Container(
                    width: 36,
                    height: 4,
                    decoration: BoxDecoration(
                      color: theme.dividerColor,
                      borderRadius: BorderRadius.circular(Radii.full),
                    ),
                  ),
                ),

                // Search field
                Padding(
                  padding: const EdgeInsets.fromLTRB(
                    Spacing.lg,
                    Spacing.md,
                    Spacing.lg,
                    Spacing.sm,
                  ),
                  child: TextField(
                    controller: _controller,
                    focusNode: _focusNode,
                    onChanged: _onQueryChanged,
                    style: TextStyle(
                      fontSize: TypeScale.bodyLg.size,
                      fontWeight: TypeScale.bodyLg.weight,
                    ),
                    decoration: InputDecoration(
                      hintText: 'Search commands...',
                      prefixIcon: const Icon(Icons.search_rounded),
                      filled: true,
                      fillColor: theme.colorScheme.surfaceContainerHighest,
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(Radii.md),
                        borderSide: BorderSide.none,
                      ),
                      contentPadding: const EdgeInsets.symmetric(
                        horizontal: Spacing.lg,
                        vertical: Spacing.md,
                      ),
                    ),
                  ),
                ),

                // Results list
                Expanded(
                  child: commands.isEmpty
                      ? _buildEmptyState(theme)
                      : ListView.builder(
                          controller: scrollController,
                          padding: const EdgeInsets.symmetric(
                            horizontal: Spacing.sm,
                          ),
                          itemCount: commands.length,
                          itemBuilder: (context, index) {
                            return _CommandTile(
                              command: commands[index],
                              onTap: () =>
                                  _executeCommand(context, commands[index]),
                            );
                          },
                        ),
                ),
              ],
            ),
          );
        },
      ),
    );
  }

  Widget _buildEmptyState(ThemeData theme) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(Spacing.xxxl),
        child: Text(
          'No commands found',
          style: TextStyle(
            fontSize: TypeScale.bodyMd.size,
            color: theme.colorScheme.onSurfaceVariant,
          ),
        ),
      ),
    );
  }
}

// ─── Command Tile ────────────────────────────────────────────────────────────

class _CommandTile extends StatelessWidget {
  final Command command;
  final VoidCallback onTap;

  const _CommandTile({
    required this.command,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(Radii.sm),
        child: Padding(
          padding: const EdgeInsets.symmetric(
            horizontal: Spacing.lg,
            vertical: Spacing.md,
          ),
          child: Row(
            children: [
              Expanded(
                child: Text(
                  command.label,
                  style: TextStyle(
                    fontSize: TypeScale.bodyMd.size,
                    fontWeight: TypeScale.bodyMd.weight,
                  ),
                ),
              ),
              const SizedBox(width: Spacing.sm),
              _CategoryChip(category: command.category, theme: theme),
            ],
          ),
        ),
      ),
    );
  }
}

// ─── Category Chip ───────────────────────────────────────────────────────────

class _CategoryChip extends StatelessWidget {
  final CommandCategory category;
  final ThemeData theme;

  const _CategoryChip({
    required this.category,
    required this.theme,
  });

  String get _label {
    switch (category) {
      case CommandCategory.navigate:
        return 'Navigate';
      case CommandCategory.action:
        return 'Action';
      case CommandCategory.setting:
        return 'Setting';
    }
  }

  Color get _color {
    switch (category) {
      case CommandCategory.navigate:
        return theme.colorScheme.primary;
      case CommandCategory.action:
        return theme.colorScheme.tertiary;
      case CommandCategory.setting:
        return theme.colorScheme.secondary;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(
        horizontal: Spacing.sm,
        vertical: Spacing.xxs,
      ),
      decoration: BoxDecoration(
        color: _color.withAlpha(25),
        borderRadius: BorderRadius.circular(Radii.sm),
        border: Border.all(color: _color.withAlpha(60)),
      ),
      child: Text(
        _label,
        style: TextStyle(
          fontSize: TypeScale.labelSm.size,
          fontWeight: TypeScale.labelSm.weight,
          color: _color,
        ),
      ),
    );
  }
}
