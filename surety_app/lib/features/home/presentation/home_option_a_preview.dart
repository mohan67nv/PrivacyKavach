import 'package:flutter/material.dart';

import '../../../core/theme/surety_tokens.dart';
import '../../../core/widgets/surety_components.dart';

class HomeOptionAPreview extends StatelessWidget {
  const HomeOptionAPreview({super.key});

  static const _metrics = [
    ('Documents received', '6', '3 New', Icons.description_outlined),
    ('Consents pending', '2', 'Action needed', Icons.verified_user_outlined),
    ('Deletion requests', '1', 'Due today', Icons.delete_outline_rounded),
    ('Shares to review', '3', 'Waiting', Icons.share_outlined),
    ('Reminders due', '3', 'Today', Icons.notifications_outlined),
  ];

  static const _activities = [
    ('Income Tax Return.pdf', 'Received from Gupta & Associates', 'New', Icons.picture_as_pdf_outlined),
    ('Consent request', 'Medical data processing', 'Pending', Icons.verified_user_outlined),
    ('PAN card shared', 'Secure access expires in 2 days', 'Review', Icons.share_outlined),
  ];

  @override
  Widget build(BuildContext context) {
    return CustomScrollView(
      key: const ValueKey('home-option-a-preview'),
      slivers: [
        SliverPadding(
          padding: const EdgeInsets.fromLTRB(
            SuretySpacing.md,
            SuretySpacing.md,
            SuretySpacing.md,
            120,
          ),
          sliver: SliverList.list(
            children: [
              _SearchCard(),
              const SizedBox(height: SuretySpacing.md),
              const _HeroCard(),
              const SizedBox(height: SuretySpacing.xl),
              const _SectionTitle(title: 'At a Glance'),
              const SizedBox(height: SuretySpacing.sm),
              SizedBox(
                height: 144,
                child: ListView.separated(
                  scrollDirection: Axis.horizontal,
                  itemCount: _metrics.length,
                  separatorBuilder: (_, _) => const SizedBox(width: SuretySpacing.sm),
                  itemBuilder: (context, index) => _MetricCard(data: _metrics[index]),
                ),
              ),
              const SizedBox(height: SuretySpacing.xl),
              const _SectionTitle(title: 'Recent Activity', action: 'View all'),
              const SizedBox(height: SuretySpacing.sm),
              SuretyCard(
                child: Column(
                  children: [
                    for (var index = 0; index < _activities.length; index++) ...[
                      _ActivityTile(data: _activities[index]),
                      if (index != _activities.length - 1) const Divider(height: 1),
                    ],
                  ],
                ),
              ),
              const SizedBox(height: SuretySpacing.xl),
              const _SectionTitle(title: 'Privacy Insights'),
              const SizedBox(height: SuretySpacing.sm),
              const _InsightsGrid(),
              const SizedBox(height: SuretySpacing.xl),
              const _SectionTitle(title: 'Quick Actions', action: 'Customize'),
              const SizedBox(height: SuretySpacing.sm),
              const _QuickActions(),
            ],
          ),
        ),
      ],
    );
  }
}

class _SearchCard extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        const Expanded(
          child: Semantics(
            textField: true,
            label: 'Search Surety',
            child: TextField(
              readOnly: true,
              decoration: InputDecoration(
                hintText: 'Search documents, people, or activity',
                prefixIcon: Icon(Icons.search_rounded),
              ),
            ),
          ),
        ),
        const SizedBox(width: SuretySpacing.sm),
        SuretyButton(
          label: 'Scan',
          icon: Icons.document_scanner_outlined,
          onPressed: () {},
        ),
      ],
    );
  }
}

class _HeroCard extends StatelessWidget {
  const _HeroCard();

  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).colorScheme;
    return SuretyCard(
      hero: true,
      padding: EdgeInsets.zero,
      child: Container(
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(SuretyRadii.hero),
          gradient: LinearGradient(
            colors: [colors.primaryContainer, colors.surface],
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
          ),
        ),
        padding: const EdgeInsets.all(SuretySpacing.xl),
        child: LayoutBuilder(
          builder: (context, constraints) {
            final content = [
              const Expanded(flex: 5, child: _HeroGreeting()),
              const SizedBox(width: SuretySpacing.md),
              const Expanded(flex: 3, child: _PrivacyScore()),
              if (constraints.maxWidth > 720) ...[
                const SizedBox(width: SuretySpacing.md),
                const Expanded(flex: 2, child: _ShieldArt()),
              ],
            ];
            if (constraints.maxWidth > 620) return Row(children: content);
            return const Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                _HeroGreeting(),
                SizedBox(height: SuretySpacing.lg),
                _PrivacyScore(),
                SizedBox(height: SuretySpacing.lg),
                _ShieldArt(),
              ],
            );
          },
        ),
      ),
    );
  }
}

class _HeroGreeting extends StatelessWidget {
  const _HeroGreeting();

  @override
  Widget build(BuildContext context) => Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          Text('Good morning, Mohana 👋', style: Theme.of(context).textTheme.headlineSmall),
          const SizedBox(height: SuretySpacing.xs),
          const Text('Your privacy looks healthy. One consent needs attention today.'),
          const SizedBox(height: SuretySpacing.md),
          SuretyButton(
            label: 'View Privacy Center',
            icon: Icons.arrow_forward_rounded,
            onPressed: () {},
          ),
        ],
      );
}

class _PrivacyScore extends StatelessWidget {
  const _PrivacyScore();

  @override
  Widget build(BuildContext context) => Semantics(
        label: 'Privacy Health score 88 out of 100. Excellent. Up 12 percent this month.',
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text('Privacy Health', style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: SuretySpacing.xs),
            Text('88', style: Theme.of(context).textTheme.displayMedium?.copyWith(fontWeight: FontWeight.w800)),
            const Text('/ 100  •  Excellent 🎉'),
            const SizedBox(height: SuretySpacing.xs),
            const Text('↑ 12% this month'),
          ],
        ),
      );
}

class _ShieldArt extends StatelessWidget {
  const _ShieldArt();

  @override
  Widget build(BuildContext context) => Container(
        alignment: Alignment.center,
        constraints: const BoxConstraints(minHeight: 120),
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          color: Theme.of(context).colorScheme.primary.withValues(alpha: 0.12),
        ),
        child: Icon(
          Icons.shield_rounded,
          size: 88,
          color: Theme.of(context).colorScheme.primary,
          semanticLabel: 'Protected privacy shield',
        ),
      );
}

class _SectionTitle extends StatelessWidget {
  const _SectionTitle({required this.title, this.action});
  final String title;
  final String? action;

  @override
  Widget build(BuildContext context) => Row(
        children: [
          Expanded(child: Text(title, style: Theme.of(context).textTheme.titleLarge)),
          if (action != null) TextButton(onPressed: () {}, child: Text(action!)),
        ],
      );
}

class _MetricCard extends StatelessWidget {
  const _MetricCard({required this.data});
  final (String, String, String, IconData) data;

  @override
  Widget build(BuildContext context) => SizedBox(
        width: 176,
        child: SuretyCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Icon(data.$4),
              const Spacer(),
              Text(data.$2, style: Theme.of(context).textTheme.headlineSmall),
              Text(data.$1, maxLines: 1, overflow: TextOverflow.ellipsis),
              const SizedBox(height: SuretySpacing.xxs),
              Text(data.$3, style: TextStyle(color: Theme.of(context).colorScheme.primary)),
            ],
          ),
        ),
      );
}

class _ActivityTile extends StatelessWidget {
  const _ActivityTile({required this.data});
  final (String, String, String, IconData) data;

  @override
  Widget build(BuildContext context) => ListTile(
        contentPadding: EdgeInsets.zero,
        leading: CircleAvatar(child: Icon(data.$4)),
        title: Text(data.$1),
        subtitle: Text(data.$2),
        trailing: Text(data.$3),
      );
}

class _InsightsGrid extends StatelessWidget {
  const _InsightsGrid();

  @override
  Widget build(BuildContext context) => LayoutBuilder(
        builder: (context, constraints) {
          final cards = const [_TrendCard(), _CategoryCard()];
          if (constraints.maxWidth > 640) {
            return Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [Expanded(child: cards[0]), const SizedBox(width: SuretySpacing.md), Expanded(child: cards[1])],
            );
          }
          return Column(children: [cards[0], const SizedBox(height: SuretySpacing.md), cards[1]]);
        },
      );
}

class _TrendCard extends StatelessWidget {
  const _TrendCard();
  @override
  Widget build(BuildContext context) => SuretyCard(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Privacy Trend', style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: SuretySpacing.lg),
            SizedBox(
              height: 112,
              child: CustomPaint(painter: _TrendPainter(Theme.of(context).colorScheme.primary), child: const SizedBox.expand()),
            ),
            const SizedBox(height: SuretySpacing.sm),
            const Text('Mar 72  •  Apr 76  •  May 79  •  Jun 83  •  Jul 88'),
          ],
        ),
      );
}

class _TrendPainter extends CustomPainter {
  const _TrendPainter(this.color);
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final points = [
      Offset(0, size.height * .78),
      Offset(size.width * .25, size.height * .65),
      Offset(size.width * .5, size.height * .52),
      Offset(size.width * .75, size.height * .32),
      Offset(size.width, size.height * .14),
    ];
    canvas.drawPath(
      Path()..moveTo(points.first.dx, points.first.dy)..addPolygon(points.skip(1).toList(), false),
      Paint()..color = color..strokeWidth = 4..style = PaintingStyle.stroke..strokeCap = StrokeCap.round,
    );
    for (final point in points) canvas.drawCircle(point, 5, Paint()..color = color);
  }

  @override
  bool shouldRepaint(covariant _TrendPainter oldDelegate) => oldDelegate.color != color;
}

class _CategoryCard extends StatelessWidget {
  const _CategoryCard();
  @override
  Widget build(BuildContext context) => SuretyCard(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Top Categories', style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: SuretySpacing.md),
            const Center(child: Text('128\nTotal items', textAlign: TextAlign.center, style: TextStyle(fontSize: 22, fontWeight: FontWeight.w700))),
            const SizedBox(height: SuretySpacing.md),
            const Wrap(
              spacing: 12,
              runSpacing: 8,
              children: [Text('● ID Proofs 24'), Text('● Financial 18'), Text('● Legal 14'), Text('● Health 8'), Text('● Other 64')],
            ),
          ],
        ),
      );
}

class _QuickActions extends StatelessWidget {
  const _QuickActions();
  @override
  Widget build(BuildContext context) => Wrap(
        spacing: SuretySpacing.sm,
        runSpacing: SuretySpacing.sm,
        children: [
          for (final action in const [
            ('Secure Upload', Icons.upload_file_outlined),
            ('Request Consent', Icons.verified_user_outlined),
            ('Secure Share', Icons.share_outlined),
            ('Request Deletion', Icons.delete_outline_rounded),
            ('Generate Report', Icons.assessment_outlined),
          ])
            ActionChip(label: Text(action.$1), avatar: Icon(action.$2, size: 18), onPressed: () {}),
        ],
      );
}
