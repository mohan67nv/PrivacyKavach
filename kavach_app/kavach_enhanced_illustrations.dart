import 'package:flutter/material.dart';
import 'dart:math' as math;

void main() {
  runApp(const KavachEnhancedApp());
}

class KavachEnhancedApp extends StatelessWidget {
  const KavachEnhancedApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Kavach Enhanced',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.deepPurple),
        useMaterial3: true,
      ),
      home: const KavachEnhancedHome(),
    );
  }
}

class KavachEnhancedHome extends StatelessWidget {
  const KavachEnhancedHome({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F5F5),
      appBar: AppBar(
        title: const Text('Kavach'),
        backgroundColor: Colors.white,
        foregroundColor: Colors.black,
        elevation: 0,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: GridView.count(
          crossAxisCount: 2,
          crossAxisSpacing: 16,
          mainAxisSpacing: 16,
          childAspectRatio: 1.2,
          children: const [
            EnhancedCard(
              title: 'Team',
              subtitle: 'Manage team members',
              illustration: TeamEnhancedIllustration(),
              backgroundColor: Color(0xFFE3F2FD),
            ),
            EnhancedCard(
              title: 'Analytics',
              subtitle: 'View insights',
              illustration: AnalyticsEnhancedIllustration(),
              backgroundColor: Color(0xFFF3E5F5),
            ),
            EnhancedCard(
              title: 'Reports',
              subtitle: 'Generate reports',
              illustration: ReportsEnhancedIllustration(),
              backgroundColor: Color(0xFFE8F5E9),
            ),
            EnhancedCard(
              title: 'Erasure',
              subtitle: 'Data deletion',
              illustration: ErasureEnhancedIllustration(),
              backgroundColor: Color(0xFFFFEBEE),
            ),
            EnhancedCard(
              title: 'Consent',
              subtitle: 'Manage consent',
              illustration: ConsentEnhancedIllustration(),
              backgroundColor: Color(0xFFE0F2F1),
            ),
            EnhancedCard(
              title: 'Badges',
              subtitle: 'Compliance badges',
              illustration: BadgesEnhancedIllustration(),
              backgroundColor: Color(0xFFFFF8E1),
            ),
            EnhancedCard(
              title: 'Upload',
              subtitle: 'Upload documents',
              illustration: UploadEnhancedIllustration(),
              backgroundColor: Color(0xFFE8EAF6),
            ),
            EnhancedCard(
              title: 'DigiLocker',
              subtitle: 'Secure storage',
              illustration: DigiLockerEnhancedIllustration(),
              backgroundColor: Color(0xFFFFF3E0),
            ),
            EnhancedCard(
              title: 'Certificates',
              subtitle: 'View certificates',
              illustration: CertificatesEnhancedIllustration(),
              backgroundColor: Color(0xFFE0F7FA),
            ),
            EnhancedCard(
              title: 'Documents',
              subtitle: 'Document library',
              illustration: DocumentsEnhancedIllustration(),
              backgroundColor: Color(0xFFF1F8E9),
            ),
            EnhancedCard(
              title: 'Pending',
              subtitle: 'Pending actions',
              badgeText: '5',
              badgeColor: Color(0xFFFFCDD2),
              illustration: PendingEnhancedIllustration(),
              backgroundColor: Color(0xFFFCE4EC),
            ),
          ],
        ),
      ),
    );
  }
}

class EnhancedCard extends StatelessWidget {
  final String title;
  final String subtitle;
  final Widget illustration;
  final Color backgroundColor;
  final String? badgeText;
  final Color? badgeColor;

  const EnhancedCard({
    super.key,
    required this.title,
    required this.subtitle,
    required this.illustration,
    required this.backgroundColor,
    this.badgeText,
    this.badgeColor,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: backgroundColor,
        borderRadius: BorderRadius.circular(20),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.08),
            blurRadius: 12,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Stack(
        children: [
          Padding(
            padding: const EdgeInsets.all(18.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(
                    fontSize: 19,
                    fontWeight: FontWeight.bold,
                    color: Colors.black87,
                    letterSpacing: -0.5,
                  ),
                ),
                const SizedBox(height: 6),
                if (badgeText != null)
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 5,
                    ),
                    decoration: BoxDecoration(
                      color: badgeColor,
                      borderRadius: BorderRadius.circular(14),
                      boxShadow: [
                        BoxShadow(
                          color: Colors.red.withOpacity(0.2),
                          blurRadius: 4,
                          offset: const Offset(0, 2),
                        ),
                      ],
                    ),
                    child: Text(
                      badgeText!,
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.bold,
                        color: Colors.red[700],
                      ),
                    ),
                  )
                else
                  Text(
                    subtitle,
                    style: TextStyle(
                      fontSize: 13,
                      color: Colors.grey[600],
                      height: 1.3,
                    ),
                  ),
              ],
            ),
          ),
          Positioned(
            right: -10,
            bottom: -10,
            child: SizedBox(
              width: 120,
              height: 120,
              child: illustration,
            ),
          ),
        ],
      ),
    );
  }
}

// ============================================================================
// 1. TEAM ILLUSTRATION - Enhanced with gradients
// ============================================================================
class TeamEnhancedIllustration extends StatelessWidget {
  const TeamEnhancedIllustration({super.key});

  @override
  Widget build(BuildContext context) {
    return CustomPaint(painter: TeamEnhancedPainter());
  }
}

class TeamEnhancedPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    // Person 3 (Back right) - with gradient
    final person3Gradient = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFFFF8A65), Color(0xFFFF6E40)],
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
      ).createShader(Rect.fromLTWH(
        size.width * 0.6,
        size.height * 0.3,
        size.width * 0.2,
        size.height * 0.35,
      ));

    // Head
    canvas.drawCircle(
      Offset(size.width * 0.72, size.height * 0.35),
      size.width * 0.08,
      person3Gradient,
    );
    // Body
    final body3Path = Path();
    body3Path.addRRect(RRect.fromRectAndRadius(
      Rect.fromLTWH(
        size.width * 0.64,
        size.height * 0.43,
        size.width * 0.16,
        size.height * 0.22,
      ),
      const Radius.circular(8),
    ));
    canvas.drawPath(body3Path, person3Gradient);

    // Person 2 (Back left) - with gradient
    final person2Gradient = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFF81C784), Color(0xFF66BB6A)],
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
      ).createShader(Rect.fromLTWH(
        size.width * 0.2,
        size.height * 0.3,
        size.width * 0.2,
        size.height * 0.35,
      ));

    canvas.drawCircle(
      Offset(size.width * 0.28, size.height * 0.35),
      size.width * 0.08,
      person2Gradient,
    );
    final body2Path = Path();
    body2Path.addRRect(RRect.fromRectAndRadius(
      Rect.fromLTWH(
        size.width * 0.20,
        size.height * 0.43,
        size.width * 0.16,
        size.height * 0.22,
      ),
      const Radius.circular(8),
    ));
    canvas.drawPath(body2Path, person2Gradient);

    // Person 1 (Front center) - main with gradient and shadow
    final person1Gradient = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFF64B5F6), Color(0xFF42A5F5)],
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
      ).createShader(Rect.fromLTWH(
        size.width * 0.4,
        size.height * 0.35,
        size.width * 0.2,
        size.height * 0.4,
      ));

    // Shadow
    final shadowPaint = Paint()
      ..color = Colors.black.withOpacity(0.15)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 4);
    canvas.drawCircle(
      Offset(size.width * 0.5, size.height * 0.42),
      size.width * 0.09,
      shadowPaint,
    );

    // Head
    canvas.drawCircle(
      Offset(size.width * 0.5, size.height * 0.40),
      size.width * 0.09,
      person1Gradient,
    );

    // Highlight on head
    final highlightPaint = Paint()
      ..color = Colors.white.withOpacity(0.3);
    canvas.drawCircle(
      Offset(size.width * 0.48, size.height * 0.38),
      size.width * 0.03,
      highlightPaint,
    );

    // Body
    final body1Path = Path();
    body1Path.addRRect(RRect.fromRectAndRadius(
      Rect.fromLTWH(
        size.width * 0.41,
        size.height * 0.49,
        size.width * 0.18,
        size.height * 0.28,
      ),
      const Radius.circular(10),
    ));
    canvas.drawPath(body1Path, person1Gradient);

    // Body highlight
    final bodyHighlight = Paint()
      ..shader = LinearGradient(
        colors: [
          Colors.white.withOpacity(0.3),
          Colors.transparent,
        ],
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
      ).createShader(Rect.fromLTWH(
        size.width * 0.42,
        size.height * 0.50,
        size.width * 0.08,
        size.height * 0.12,
      ));
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(
          size.width * 0.42,
          size.height * 0.50,
          size.width * 0.08,
          size.height * 0.12,
        ),
        const Radius.circular(6),
      ),
      bodyHighlight,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

// ============================================================================
// 2. ANALYTICS ILLUSTRATION - Enhanced with 3D effect
// ============================================================================
class AnalyticsEnhancedIllustration extends StatelessWidget {
  const AnalyticsEnhancedIllustration({super.key});

  @override
  Widget build(BuildContext context) {
    return CustomPaint(painter: AnalyticsEnhancedPainter());
  }
}

class AnalyticsEnhancedPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    // Pie chart with gradient segments
    final center = Offset(size.width * 0.35, size.height * 0.42);
    final radius = size.width * 0.16;

    // Shadow for pie chart
    final shadowPaint = Paint()
      ..color = Colors.black.withOpacity(0.1)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 6);
    canvas.drawCircle(
      Offset(center.dx + 2, center.dy + 2),
      radius,
      shadowPaint,
    );

    // Segment 1 - Purple with gradient
    final segment1Paint = Paint()
      ..shader = const RadialGradient(
        colors: [Color(0xFFAB47BC), Color(0xFF8E24AA)],
      ).createShader(Rect.fromCircle(center: center, radius: radius));
    canvas.drawArc(
      Rect.fromCircle(center: center, radius: radius),
      -math.pi / 2,
      math.pi * 0.6,
      true,
      segment1Paint,
    );

    // Segment 2 - Blue with gradient
    final segment2Paint = Paint()
      ..shader = const RadialGradient(
        colors: [Color(0xFF42A5F5), Color(0xFF1E88E5)],
      ).createShader(Rect.fromCircle(center: center, radius: radius));
    canvas.drawArc(
      Rect.fromCircle(center: center, radius: radius),
      -math.pi / 2 + math.pi * 0.6,
      math.pi * 0.8,
      true,
      segment2Paint,
    );

    // Segment 3 - Green with gradient
    final segment3Paint = Paint()
      ..shader = const RadialGradient(
        colors: [Color(0xFF66BB6A), Color(0xFF43A047)],
      ).createShader(Rect.fromCircle(center: center, radius: radius));
    canvas.drawArc(
      Rect.fromCircle(center: center, radius: radius),
      -math.pi / 2 + math.pi * 1.4,
      math.pi * 0.6,
      true,
      segment3Paint,
    );

    // Bar chart with 3D effect
    final bars = [
      {
        'x': 0.56,
        'height': 0.18,
        'colors': [const Color(0xFFEC407A), const Color(0xFFD81B60)]
      },
      {
        'x': 0.67,
        'height': 0.28,
        'colors': [const Color(0xFFAB47BC), const Color(0xFF8E24AA)]
      },
      {
        'x': 0.78,
        'height': 0.38,
        'colors': [const Color(0xFF7E57C2), const Color(0xFF5E35B1)]
      },
    ];

    for (var bar in bars) {
      final barRect = Rect.fromLTWH(
        size.width * (bar['x'] as double),
        size.height * (0.72 - (bar['height'] as double)),
        size.width * 0.09,
        size.height * (bar['height'] as double),
      );

      // Shadow
      final barShadow = Paint()
        ..color = Colors.black.withOpacity(0.15)
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 3);
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          barRect.shift(const Offset(2, 2)),
          const Radius.circular(5),
        ),
        barShadow,
      );

      // Bar with gradient
      final barPaint = Paint()
        ..shader = LinearGradient(
          colors: bar['colors'] as List<Color>,
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
        ).createShader(barRect);
      canvas.drawRRect(
        RRect.fromRectAndRadius(barRect, const Radius.circular(5)),
        barPaint,
      );

      // Highlight
      final highlightPaint = Paint()
        ..color = Colors.white.withOpacity(0.3);
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromLTWH(
            barRect.left + 2,
            barRect.top + 2,
            barRect.width * 0.3,
            barRect.height * 0.4,
          ),
          const Radius.circular(3),
        ),
        highlightPaint,
      );
    }

    // Trend line with glow
    final trendPaint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 3
      ..color = const Color(0xFFFFB74D)
      ..strokeCap = StrokeCap.round
      ..maskFilter = const MaskFilter.blur(BlurStyle.solid, 2);

    final path = Path();
    path.moveTo(size.width * 0.22, size.height * 0.68);
    path.quadraticBezierTo(
      size.width * 0.30,
      size.height * 0.63,
      size.width * 0.38,
      size.height * 0.58,
    );
    path.quadraticBezierTo(
      size.width * 0.44,
      size.height * 0.54,
      size.width * 0.50,
      size.height * 0.52,
    );
    canvas.drawPath(path, trendPaint);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

// ============================================================================
// 3. REPORTS ILLUSTRATION - Enhanced with depth
// ============================================================================
class ReportsEnhancedIllustration extends StatelessWidget {
  const ReportsEnhancedIllustration({super.key});

  @override
  Widget build(BuildContext context) {
    return CustomPaint(painter: ReportsEnhancedPainter());
  }
}

class ReportsEnhancedPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    // Document 3 (furthest back)
    final doc3Rect = Rect.fromLTWH(
      size.width * 0.22,
      size.height * 0.38,
      size.width * 0.42,
      size.height * 0.52,
    );
    final doc3Paint = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFFA5D6A7), Color(0xFF81C784)],
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
      ).createShader(doc3Rect);
    canvas.drawRRect(
      RRect.fromRectAndRadius(doc3Rect, const Radius.circular(10)),
      doc3Paint,
    );

    // Document 2 (middle)
    final doc2Rect = Rect.fromLTWH(
      size.width * 0.28,
      size.height * 0.33,
      size.width * 0.42,
      size.height * 0.52,
    );

    // Shadow
    final shadowPaint = Paint()
      ..color = Colors.black.withOpacity(0.12)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 4);
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        doc2Rect.shift(const Offset(2, 2)),
        const Radius.circular(10),
      ),
      shadowPaint,
    );

    final doc2Paint = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFF81C784), Color(0xFF66BB6A)],
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
      ).createShader(doc2Rect);
    canvas.drawRRect(
      RRect.fromRectAndRadius(doc2Rect, const Radius.circular(10)),
      doc2Paint,
    );

    // Document 1 (front) with shadow
    final doc1Rect = Rect.fromLTWH(
      size.width * 0.34,
      size.height * 0.28,
      size.width * 0.42,
      size.height * 0.52,
    );

    canvas.drawRRect(
      RRect.fromRectAndRadius(
        doc1Rect.shift(const Offset(3, 3)),
        const Radius.circular(10),
      ),
      shadowPaint,
    );

    final doc1Paint = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFF66BB6A), Color(0xFF4CAF50)],
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
      ).createShader(doc1Rect);
    canvas.drawRRect(
      RRect.fromRectAndRadius(doc1Rect, const Radius.circular(10)),
      doc1Paint,
    );

    // Paper texture lines with gradient
    for (int i = 0; i < 4; i++) {
      final lineRect = Rect.fromLTWH(
        size.width * 0.39,
        size.height * (0.38 + i * 0.08),
        size.width * 0.28,
        size.height * 0.025,
      );

      final linePaint = Paint()
        ..shader = LinearGradient(
          colors: [
            Colors.white.withOpacity(0.4),
            Colors.white.withOpacity(0.2),
          ],
          begin: Alignment.centerLeft,
          end: Alignment.centerRight,
        ).createShader(lineRect);

      canvas.drawRRect(
        RRect.fromRectAndRadius(lineRect, const Radius.circular(2)),
        linePaint,
      );
    }

    // Mini chart with glow
    final chartPaint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.5
      ..color = Colors.white
      ..strokeCap = StrokeCap.round
      ..maskFilter = const MaskFilter.blur(BlurStyle.solid, 1);

    final chartPath = Path();
    chartPath.moveTo(size.width * 0.42, size.height * 0.66);
    chartPath.lineTo(size.width * 0.48, size.height * 0.63);
    chartPath.lineTo(size.width * 0.54, size.height * 0.68);
    chartPath.lineTo(size.width * 0.60, size.height * 0.61);
    canvas.drawPath(chartPath, chartPaint);

    // Fold/corner effect
    final foldPath = Path();
    foldPath.moveTo(doc1Rect.right, doc1Rect.top);
    foldPath.lineTo(doc1Rect.right - size.width * 0.08, doc1Rect.top);
    foldPath.lineTo(doc1Rect.right, doc1Rect.top + size.height * 0.08);
    foldPath.close();

    final foldPaint = Paint()
      ..shader = LinearGradient(
        colors: [
          Colors.white.withOpacity(0.3),
          Colors.black.withOpacity(0.1),
        ],
      ).createShader(foldPath.getBounds());
    canvas.drawPath(foldPath, foldPaint);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

// ============================================================================
// 4. ERASURE ILLUSTRATION - Enhanced with 3D trash bin
// ============================================================================
class ErasureEnhancedIllustration extends StatelessWidget {
  const ErasureEnhancedIllustration({super.key});

  @override
  Widget build(BuildContext context) {
    return CustomPaint(painter: ErasureEnhancedPainter());
  }
}

class ErasureEnhancedPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    // Shadow under bin
    final shadowPaint = Paint()
      ..color = Colors.black.withOpacity(0.15)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 6);
    canvas.drawOval(
      Rect.fromLTWH(
        size.width * 0.34,
        size.height * 0.76,
        size.width * 0.32,
        size.height * 0.08,
      ),
      shadowPaint,
    );

    // Bin body with gradient
    final binPath = Path();
    binPath.moveTo(size.width * 0.35, size.height * 0.45);
    binPath.lineTo(size.width * 0.65, size.height * 0.45);
    binPath.lineTo(size.width * 0.62, size.height * 0.76);
    binPath.quadraticBezierTo(
      size.width * 0.5,
      size.height * 0.79,
      size.width * 0.38,
      size.height * 0.76,
    );
    binPath.close();

    final binGradient = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFFEF5350), Color(0xFFE53935)],
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
      ).createShader(binPath.getBounds());
    canvas.drawPath(binPath, binGradient);

    // Bin highlight
    final highlightPath = Path();
    highlightPath.moveTo(size.width * 0.37, size.height * 0.47);
    highlightPath.lineTo(size.width * 0.45, size.height * 0.47);
    highlightPath.lineTo(size.width * 0.43, size.height * 0.62);
    highlightPath.lineTo(size.width * 0.38, size.height * 0.62);
    highlightPath.close();

    final highlightPaint = Paint()
      ..shader = LinearGradient(
        colors: [
          Colors.white.withOpacity(0.3),
          Colors.transparent,
        ],
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
      ).createShader(highlightPath.getBounds());
    canvas.drawPath(highlightPath, highlightPaint);

    // Lid with gradient
    final lidRect = Rect.fromLTWH(
      size.width * 0.31,
      size.height * 0.39,
      size.width * 0.38,
      size.height * 0.07,
    );
    final lidPaint = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFFD32F2F), Color(0xFFC62828)],
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
      ).createShader(lidRect);
    canvas.drawRRect(
      RRect.fromRectAndRadius(lidRect, const Radius.circular(4)),
      lidPaint,
    );

    // Handle on lid
    final handleRect = Rect.fromLTWH(
      size.width * 0.44,
      size.height * 0.34,
      size.width * 0.12,
      size.height * 0.06,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(handleRect, const Radius.circular(3)),
      lidPaint,
    );

    // Vertical stripes on bin
    final stripePaint = Paint()
      ..shader = LinearGradient(
        colors: [
          Colors.white.withOpacity(0.2),
          Colors.white.withOpacity(0.1),
        ],
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
      ).createShader(Rect.fromLTWH(0, size.height * 0.50, size.width, size.height * 0.20));

    for (int i = 0; i < 2; i++) {
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromLTWH(
            size.width * (0.42 + i * 0.10),
            size.height * 0.50,
            size.width * 0.04,
            size.height * 0.20,
          ),
          const Radius.circular(2),
        ),
        stripePaint,
      );
    }

    // Delete X icon with glow
    final xPaint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 4
      ..color = const Color(0xFFFF5252)
      ..strokeCap = StrokeCap.round
      ..maskFilter = const MaskFilter.blur(BlurStyle.solid, 3);

    canvas.drawLine(
      Offset(size.width * 0.72, size.height * 0.28),
      Offset(size.width * 0.85, size.height * 0.41),
      xPaint,
    );
    canvas.drawLine(
      Offset(size.width * 0.85, size.height * 0.28),
      Offset(size.width * 0.72, size.height * 0.41),
      xPaint,
    );

    // Solid X on top
    xPaint.maskFilter = null;
    xPaint.strokeWidth = 3;
    canvas.drawLine(
      Offset(size.width * 0.72, size.height * 0.28),
      Offset(size.width * 0.85, size.height * 0.41),
      xPaint,
    );
    canvas.drawLine(
      Offset(size.width * 0.85, size.height * 0.28),
      Offset(size.width * 0.72, size.height * 0.41),
      xPaint,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

// ============================================================================
// 5. CONSENT ILLUSTRATION - Enhanced with depth and glow
// ============================================================================
class ConsentEnhancedIllustration extends StatelessWidget {
  const ConsentEnhancedIllustration({super.key});

  @override
  Widget build(BuildContext context) {
    return CustomPaint(painter: ConsentEnhancedPainter());
  }
}

class ConsentEnhancedPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    // Document shadow
    final docShadow = Paint()
      ..color = Colors.black.withOpacity(0.12)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 6);
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(
          size.width * 0.26,
          size.height * 0.37,
          size.width * 0.46,
          size.height * 0.48,
        ),
        const Radius.circular(10),
      ),
      docShadow,
    );

    // Document background with gradient
    final docRect = Rect.fromLTWH(
      size.width * 0.24,
      size.height * 0.35,
      size.width * 0.46,
      size.height * 0.48,
    );
    final docPaint = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFF80CBC4), Color(0xFF4DB6AC)],
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
      ).createShader(docRect);
    canvas.drawRRect(
      RRect.fromRectAndRadius(docRect, const Radius.circular(10)),
      docPaint,
    );

    // Checkboxes with 3D effect
    final checkboxPaint = Paint()
      ..style = PaintingStyle.fill
      ..color = Colors.white;

    for (int i = 0; i < 3; i++) {
      final checkboxRect = Rect.fromLTWH(
        size.width * 0.29,
        size.height * (0.42 + i * 0.11),
        size.width * 0.09,
        size.height * 0.07,
      );

      // Checkbox shadow
      final checkShadow = Paint()
        ..color = Colors.black.withOpacity(0.1);
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          checkboxRect.shift(const Offset(1, 1)),
          const Radius.circular(4),
        ),
        checkShadow,
      );

      // Checkbox
      canvas.drawRRect(
        RRect.fromRectAndRadius(checkboxRect, const Radius.circular(4)),
        checkboxPaint,
      );

      // Checkbox border
      final borderPaint = Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2
        ..color = const Color(0xFF26A69A);
      canvas.drawRRect(
        RRect.fromRectAndRadius(checkboxRect, const Radius.circular(4)),
        borderPaint,
      );
    }

    // Lines next to checkboxes
    final linePaint = Paint()
      ..color = Colors.white.withOpacity(0.5);
    for (int i = 0; i < 3; i++) {
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromLTWH(
            size.width * 0.40,
            size.height * (0.44 + i * 0.11),
            size.width * 0.22,
            size.height * 0.025,
          ),
          const Radius.circular(2),
        ),
        linePaint,
      );
    }

    // Big approval circle with glow
    final approvalCenter = Offset(size.width * 0.68, size.height * 0.52);
    final approvalRadius = size.width * 0.17;

    // Outer glow
    final glowPaint = Paint()
      ..shader = RadialGradient(
        colors: [
          const Color(0xFF00C853).withOpacity(0.3),
          Colors.transparent,
        ],
      ).createShader(Rect.fromCircle(center: approvalCenter, radius: approvalRadius * 1.3));
    canvas.drawCircle(approvalCenter, approvalRadius * 1.3, glowPaint);

    // Main circle shadow
    final circleShadow = Paint()
      ..color = Colors.black.withOpacity(0.2)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 4);
    canvas.drawCircle(
      Offset(approvalCenter.dx + 2, approvalCenter.dy + 2),
      approvalRadius,
      circleShadow,
    );

    // Main circle with gradient
    final circlePaint = Paint()
      ..shader = const RadialGradient(
        colors: [Color(0xFF00E676), Color(0xFF00C853)],
      ).createShader(Rect.fromCircle(center: approvalCenter, radius: approvalRadius));
    canvas.drawCircle(approvalCenter, approvalRadius, circlePaint);

    // Checkmark with glow
    final checkPaint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 5
      ..color = Colors.white
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round
      ..maskFilter = const MaskFilter.blur(BlurStyle.solid, 2);

    final checkPath = Path();
    checkPath.moveTo(size.width * 0.59, size.height * 0.52);
    checkPath.lineTo(size.width * 0.65, size.height * 0.58);
    checkPath.lineTo(size.width * 0.77, size.height * 0.44);
    canvas.drawPath(checkPath, checkPaint);

    // Solid checkmark on top
    checkPaint.maskFilter = null;
    checkPaint.strokeWidth = 4;
    canvas.drawPath(checkPath, checkPaint);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}


// ============================================================================
// 6. BADGES ILLUSTRATION - Enhanced with metallic effect
// ============================================================================
class BadgesEnhancedIllustration extends StatelessWidget {
  const BadgesEnhancedIllustration({super.key});

  @override
  Widget build(BuildContext context) {
    return CustomPaint(painter: BadgesEnhancedPainter());
  }
}

class BadgesEnhancedPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width * 0.5, size.height * 0.46);
    final mainRadius = size.width * 0.19;

    // Shadow under badge
    final shadowPaint = Paint()
      ..color = Colors.black.withOpacity(0.2)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 8);
    canvas.drawCircle(
      Offset(center.dx + 2, center.dy + 3),
      mainRadius,
      shadowPaint,
    );

    // Outer gold ring with gradient
    final outerPaint = Paint()
      ..shader = const RadialGradient(
        colors: [Color(0xFFFFD54F), Color(0xFFFFB300), Color(0xFFFF8F00)],
        stops: [0.0, 0.5, 1.0],
      ).createShader(Rect.fromCircle(center: center, radius: mainRadius));
    canvas.drawCircle(center, mainRadius, outerPaint);

    // Metallic shine effect
    final shinePaint = Paint()
      ..shader = LinearGradient(
        colors: [
          Colors.white.withOpacity(0.6),
          Colors.transparent,
          Colors.black.withOpacity(0.1),
        ],
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
      ).createShader(Rect.fromCircle(center: center, radius: mainRadius));
    canvas.drawCircle(center, mainRadius, shinePaint);

    // Inner orange circle
    final innerRadius = size.width * 0.15;
    final innerPaint = Paint()
      ..shader = const RadialGradient(
        colors: [Color(0xFFFFB300), Color(0xFFFF8F00)],
      ).createShader(Rect.fromCircle(center: center, radius: innerRadius));
    canvas.drawCircle(center, innerRadius, innerPaint);

    // Ribbon left with gradient
    final leftRibbonPath = Path();
    leftRibbonPath.moveTo(size.width * 0.40, size.height * 0.60);
    leftRibbonPath.lineTo(size.width * 0.33, size.height * 0.78);
    leftRibbonPath.lineTo(size.width * 0.38, size.height * 0.75);
    leftRibbonPath.lineTo(size.width * 0.44, size.height * 0.60);
    leftRibbonPath.close();

    final ribbonPaint = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFFFF6F00), Color(0xFFE65100)],
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
      ).createShader(leftRibbonPath.getBounds());
    canvas.drawPath(leftRibbonPath, ribbonPaint);

    // Ribbon shadow
    final ribbonShadow = Paint()
      ..color = Colors.black.withOpacity(0.3);
    final leftShadowPath = Path();
    leftShadowPath.moveTo(size.width * 0.38, size.height * 0.75);
    leftShadowPath.lineTo(size.width * 0.33, size.height * 0.78);
    leftShadowPath.lineTo(size.width * 0.35, size.height * 0.77);
    leftShadowPath.close();
    canvas.drawPath(leftShadowPath, ribbonShadow);

    // Ribbon right
    final rightRibbonPath = Path();
    rightRibbonPath.moveTo(size.width * 0.60, size.height * 0.60);
    rightRibbonPath.lineTo(size.width * 0.67, size.height * 0.78);
    rightRibbonPath.lineTo(size.width * 0.62, size.height * 0.75);
    rightRibbonPath.lineTo(size.width * 0.56, size.height * 0.60);
    rightRibbonPath.close();
    canvas.drawPath(rightRibbonPath, ribbonPaint);

    final rightShadowPath = Path();
    rightShadowPath.moveTo(size.width * 0.62, size.height * 0.75);
    rightShadowPath.lineTo(size.width * 0.67, size.height * 0.78);
    rightShadowPath.lineTo(size.width * 0.65, size.height * 0.77);
    rightShadowPath.close();
    canvas.drawPath(rightShadowPath, ribbonShadow);

    // Star in center with glow
    final starPath = Path();
    final starOuterRadius = size.width * 0.09;
    final starInnerRadius = size.width * 0.045;

    for (int i = 0; i < 5; i++) {
      final outerAngle = (i * 72 - 90) * math.pi / 180;
      final innerAngle = ((i * 72 - 90) + 36) * math.pi / 180;

      final outerX = center.dx + starOuterRadius * math.cos(outerAngle);
      final outerY = center.dy + starOuterRadius * math.sin(outerAngle);

      if (i == 0) {
        starPath.moveTo(outerX, outerY);
      } else {
        starPath.lineTo(outerX, outerY);
      }

      final innerX = center.dx + starInnerRadius * math.cos(innerAngle);
      final innerY = center.dy + starInnerRadius * math.sin(innerAngle);
      starPath.lineTo(innerX, innerY);
    }
    starPath.close();

    // Star glow
    final starGlowPaint = Paint()
      ..color = Colors.white.withOpacity(0.5)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 4);
    canvas.drawPath(starPath, starGlowPaint);

    // Star solid
    final starPaint = Paint()..color = Colors.white;
    canvas.drawPath(starPath, starPaint);

    // Small silver badge behind
    final smallCenter = Offset(size.width * 0.78, size.height * 0.32);
    final smallRadius = size.width * 0.13;

    final silverPaint = Paint()
      ..shader = const RadialGradient(
        colors: [
          Color(0xFFE0E0E0),
          Color(0xFFBDBDBD),
          Color(0xFF9E9E9E),
        ],
      ).createShader(Rect.fromCircle(center: smallCenter, radius: smallRadius));
    canvas.drawCircle(smallCenter, smallRadius, silverPaint);

    // Shine on silver badge
    final silverShinePaint = Paint()
      ..color = Colors.white.withOpacity(0.4);
    canvas.drawCircle(
      Offset(smallCenter.dx - size.width * 0.03, smallCenter.dy - size.height * 0.02),
      size.width * 0.04,
      silverShinePaint,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

// ============================================================================
// 7. UPLOAD ILLUSTRATION - Enhanced with 3D cloud
// ============================================================================
class UploadEnhancedIllustration extends StatelessWidget {
  const UploadEnhancedIllustration({super.key});

  @override
  Widget build(BuildContext context) {
    return CustomPaint(painter: UploadEnhancedPainter());
  }
}

class UploadEnhancedPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    // Cloud shadow
    final cloudShadow = Paint()
      ..color = Colors.black.withOpacity(0.15)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 8);

    final shadowPath = Path();
    shadowPath.addOval(Rect.fromCircle(
      center: Offset(size.width * 0.40, size.height * 0.44),
      radius: size.width * 0.13,
    ));
    shadowPath.addOval(Rect.fromCircle(
      center: Offset(size.width * 0.52, size.height * 0.40),
      radius: size.width * 0.15,
    ));
    shadowPath.addOval(Rect.fromCircle(
      center: Offset(size.width * 0.62, size.height * 0.44),
      radius: size.width * 0.11,
    ));
    canvas.drawPath(shadowPath, cloudShadow);

    // Cloud parts with gradient
    final cloudGradient = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFF7986CB), Color(0xFF5C6BC0)],
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
      ).createShader(Rect.fromLTWH(
        size.width * 0.25,
        size.height * 0.30,
        size.width * 0.50,
        size.height * 0.25,
      ));

    // Left cloud puff
    canvas.drawCircle(
      Offset(size.width * 0.40, size.height * 0.42),
      size.width * 0.13,
      cloudGradient,
    );

    // Highlight on left puff
    final highlightPaint = Paint()
      ..color = Colors.white.withOpacity(0.3);
    canvas.drawCircle(
      Offset(size.width * 0.37, size.height * 0.39),
      size.width * 0.05,
      highlightPaint,
    );

    // Middle cloud puff (largest)
    canvas.drawCircle(
      Offset(size.width * 0.52, size.height * 0.38),
      size.width * 0.15,
      cloudGradient,
    );

    // Highlight on middle puff
    canvas.drawCircle(
      Offset(size.width * 0.48, size.height * 0.35),
      size.width * 0.06,
      highlightPaint,
    );

    // Right cloud puff
    canvas.drawCircle(
      Offset(size.width * 0.62, size.height * 0.42),
      size.width * 0.11,
      cloudGradient,
    );

    // Cloud bottom (connecting base)
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(
          size.width * 0.31,
          size.height * 0.42,
          size.width * 0.40,
          size.height * 0.10,
        ),
        const Radius.circular(5),
      ),
      cloudGradient,
    );

    // Upload arrow with glow
    final arrowGlowPaint = Paint()
      ..color = Colors.white.withOpacity(0.5)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 6);

    // Arrow shaft glow
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(
          size.width * 0.47,
          size.height * 0.58,
          size.width * 0.10,
          size.height * 0.22,
        ),
        const Radius.circular(5),
      ),
      arrowGlowPaint,
    );

    // Arrow shaft solid
    final arrowPaint = Paint()..color = Colors.white;
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(
          size.width * 0.47,
          size.height * 0.58,
          size.width * 0.10,
          size.height * 0.22,
        ),
        const Radius.circular(5),
      ),
      arrowPaint,
    );

    // Arrow head
    final arrowHeadPath = Path();
    arrowHeadPath.moveTo(size.width * 0.52, size.height * 0.51);
    arrowHeadPath.lineTo(size.width * 0.38, size.height * 0.62);
    arrowHeadPath.lineTo(size.width * 0.66, size.height * 0.62);
    arrowHeadPath.close();

    // Arrow head glow
    canvas.drawPath(arrowHeadPath, arrowGlowPaint);

    // Arrow head solid
    canvas.drawPath(arrowHeadPath, arrowPaint);

    // Shadow on arrow
    final arrowShadowPaint = Paint()
      ..shader = LinearGradient(
        colors: [
          Colors.black.withOpacity(0.1),
          Colors.transparent,
        ],
        begin: Alignment.centerLeft,
        end: Alignment.centerRight,
      ).createShader(Rect.fromLTWH(
        size.width * 0.47,
        size.height * 0.58,
        size.width * 0.10,
        size.height * 0.22,
      ));
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(
          size.width * 0.47,
          size.height * 0.58,
          size.width * 0.04,
          size.height * 0.22,
        ),
        const Radius.circular(5),
      ),
      arrowShadowPaint,
    );

    // Document corner with gradient
    final docRect = Rect.fromLTWH(
      size.width * 0.70,
      size.height * 0.58,
      size.width * 0.20,
      size.height * 0.25,
    );
    final docPaint = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFF9575CD), Color(0xFF7E57C2)],
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
      ).createShader(docRect);
    canvas.drawRRect(
      RRect.fromRectAndRadius(docRect, const Radius.circular(5)),
      docPaint,
    );

    // Document lines
    final docLinePaint = Paint()
      ..color = Colors.white.withOpacity(0.5);
    for (int i = 0; i < 3; i++) {
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromLTWH(
            size.width * 0.73,
            size.height * (0.62 + i * 0.05),
            size.width * 0.12,
            size.height * 0.02,
          ),
          const Radius.circular(1),
        ),
        docLinePaint,
      );
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

// ============================================================================
// 8. DIGILOCKER ILLUSTRATION - Enhanced with metallic safe
// ============================================================================
class DigiLockerEnhancedIllustration extends StatelessWidget {
  const DigiLockerEnhancedIllustration({super.key});

  @override
  Widget build(BuildContext context) {
    return CustomPaint(painter: DigiLockerEnhancedPainter());
  }
}

class DigiLockerEnhancedPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    // Safe shadow
    final safeShadow = Paint()
      ..color = Colors.black.withOpacity(0.2)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 8);
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(
          size.width * 0.31,
          size.height * 0.37,
          size.width * 0.46,
          size.height * 0.48,
        ),
        const Radius.circular(10),
      ),
      safeShadow,
    );

    // Safe body with metallic gradient
    final safeRect = Rect.fromLTWH(
      size.width * 0.29,
      size.height * 0.35,
      size.width * 0.46,
      size.height * 0.48,
    );
    final safePaint = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFFFFB74D), Color(0xFFFF9800), Color(0xFFF57C00)],
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
      ).createShader(safeRect);
    canvas.drawRRect(
      RRect.fromRectAndRadius(safeRect, const Radius.circular(10)),
      safePaint,
    );

    // Metallic shine effect
    final shinePath = Path();
    shinePath.moveTo(size.width * 0.32, size.height * 0.38);
    shinePath.lineTo(size.width * 0.45, size.height * 0.38);
    shinePath.lineTo(size.width * 0.40, size.height * 0.55);
    shinePath.lineTo(size.width * 0.32, size.height * 0.52);
    shinePath.close();

    final shinePaint = Paint()
      ..shader = LinearGradient(
        colors: [
          Colors.white.withOpacity(0.4),
          Colors.white.withOpacity(0.1),
        ],
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
      ).createShader(shinePath.getBounds());
    canvas.drawPath(shinePath, shinePaint);

    // Door frame (darker)
    final doorRect = Rect.fromLTWH(
      size.width * 0.32,
      size.height * 0.38,
      size.width * 0.40,
      size.height * 0.42,
    );
    final doorPaint = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFFFF9800), Color(0xFFF57C00)],
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
      ).createShader(doorRect);
    canvas.drawRRect(
      RRect.fromRectAndRadius(doorRect, const Radius.circular(8)),
      doorPaint,
    );

    // Lock mechanism base
    final lockCenter = Offset(size.width * 0.52, size.height * 0.59);
    final lockRadius = size.width * 0.11;

    // Lock shadow
    final lockShadow = Paint()
      ..color = Colors.black.withOpacity(0.3);
    canvas.drawCircle(
      Offset(lockCenter.dx + 1, lockCenter.dy + 1),
      lockRadius,
      lockShadow,
    );

    // Lock circle with gradient
    final lockPaint = Paint()
      ..shader = const RadialGradient(
        colors: [Color(0xFF616161), Color(0xFF424242)],
      ).createShader(Rect.fromCircle(center: lockCenter, radius: lockRadius));
    canvas.drawCircle(lockCenter, lockRadius, lockPaint);

    // Lock metallic highlight
    final lockHighlight = Paint()
      ..color = Colors.white.withOpacity(0.2);
    canvas.drawCircle(
      Offset(lockCenter.dx - size.width * 0.03, lockCenter.dy - size.height * 0.02),
      size.width * 0.04,
      lockHighlight,
    );

    // Keyhole - top circle
    final keyholePaint = Paint()
      ..shader = const RadialGradient(
        colors: [
          Color(0xFFFFCC80),
          Color(0xFFFFB74D),
        ],
      ).createShader(Rect.fromCircle(
        center: Offset(lockCenter.dx, lockCenter.dy - size.height * 0.01),
        radius: size.width * 0.035,
      ));
    canvas.drawCircle(
      Offset(lockCenter.dx, lockCenter.dy - size.height * 0.01),
      size.width * 0.035,
      keyholePaint,
    );

    // Keyhole slot
    final keyholeSlotPath = Path();
    keyholeSlotPath.moveTo(size.width * 0.50, size.height * 0.58);
    keyholeSlotPath.lineTo(size.width * 0.48, size.height * 0.65);
    keyholeSlotPath.lineTo(size.width * 0.56, size.height * 0.65);
    keyholeSlotPath.lineTo(size.width * 0.54, size.height * 0.58);
    keyholeSlotPath.close();
    canvas.drawPath(keyholeSlotPath, keyholePaint);

    // Digital indicator (LED) with glow
    final ledGlow = Paint()
      ..shader = RadialGradient(
        colors: [
          const Color(0xFF00E676).withOpacity(0.6),
          Colors.transparent,
        ],
      ).createShader(Rect.fromCircle(
        center: Offset(size.width * 0.68, size.height * 0.42),
        radius: size.width * 0.05,
      ));
    canvas.drawCircle(
      Offset(size.width * 0.68, size.height * 0.42),
      size.width * 0.05,
      ledGlow,
    );

    // LED solid
    final ledPaint = Paint()
      ..shader = const RadialGradient(
        colors: [Color(0xFF00E676), Color(0xFF00C853)],
      ).createShader(Rect.fromCircle(
        center: Offset(size.width * 0.68, size.height * 0.42),
        radius: size.width * 0.028,
      ));
    canvas.drawCircle(
      Offset(size.width * 0.68, size.height * 0.42),
      size.width * 0.028,
      ledPaint,
    );

    // Shield icon with gradient
    final shieldPath = Path();
    shieldPath.moveTo(size.width * 0.75, size.height * 0.60);
    shieldPath.lineTo(size.width * 0.70, size.height * 0.63);
    shieldPath.lineTo(size.width * 0.70, size.height * 0.73);
    shieldPath.quadraticBezierTo(
      size.width * 0.70,
      size.height * 0.78,
      size.width * 0.75,
      size.height * 0.80,
    );
    shieldPath.quadraticBezierTo(
      size.width * 0.80,
      size.height * 0.78,
      size.width * 0.80,
      size.height * 0.73,
    );
    shieldPath.lineTo(size.width * 0.80, size.height * 0.63);
    shieldPath.close();

    final shieldPaint = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFF42A5F5), Color(0xFF1976D2)],
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
      ).createShader(shieldPath.getBounds());
    canvas.drawPath(shieldPath, shieldPaint);

    // Checkmark on shield
    final checkPaint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2
      ..color = Colors.white
      ..strokeCap = StrokeCap.round;
    canvas.drawLine(
      Offset(size.width * 0.72, size.height * 0.70),
      Offset(size.width * 0.74, size.height * 0.72),
      checkPaint,
    );
    canvas.drawLine(
      Offset(size.width * 0.74, size.height * 0.72),
      Offset(size.width * 0.78, size.height * 0.67),
      checkPaint,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

// ============================================================================
// 9. CERTIFICATES ILLUSTRATION - Enhanced with realistic paper effect
// ============================================================================
class CertificatesEnhancedIllustration extends StatelessWidget {
  const CertificatesEnhancedIllustration({super.key});

  @override
  Widget build(BuildContext context) {
    return CustomPaint(painter: CertificatesEnhancedPainter());
  }
}

class CertificatesEnhancedPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    // Certificate shadow
    final certShadow = Paint()
      ..color = Colors.black.withOpacity(0.15)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 10);
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(
          size.width * 0.29,
          size.height * 0.32,
          size.width * 0.50,
          size.height * 0.54,
        ),
        const Radius.circular(10),
      ),
      certShadow,
    );

    // Certificate paper with gradient
    final certRect = Rect.fromLTWH(
      size.width * 0.27,
      size.height * 0.30,
      size.width * 0.50,
      size.height * 0.54,
    );
    final certPaint = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFF4DD0E1), Color(0xFF00BCD4)],
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
      ).createShader(certRect);
    canvas.drawRRect(
      RRect.fromRectAndRadius(certRect, const Radius.circular(10)),
      certPaint,
    );

    // Paper texture/highlight
    final texturePaint = Paint()
      ..shader = LinearGradient(
        colors: [
          Colors.white.withOpacity(0.2),
          Colors.transparent,
        ],
        begin: Alignment.topLeft,
        end: Alignment.center,
      ).createShader(certRect);
    canvas.drawRRect(
      RRect.fromRectAndRadius(certRect, const Radius.circular(10)),
      texturePaint,
    );

    // Decorative border
    final borderPaint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.5
      ..shader = LinearGradient(
        colors: [
          Colors.white.withOpacity(0.6),
          Colors.white.withOpacity(0.3),
        ],
      ).createShader(Rect.fromLTWH(
        size.width * 0.30,
        size.height * 0.33,
        size.width * 0.44,
        size.height * 0.48,
      ));
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(
          size.width * 0.30,
          size.height * 0.33,
          size.width * 0.44,
          size.height * 0.48,
        ),
        const Radius.circular(8),
      ),
      borderPaint,
    );

    // Gold seal with metallic effect
    final sealCenter = Offset(size.width * 0.68, size.height * 0.68);
    final sealRadius = size.width * 0.10;

    // Seal glow
    final sealGlow = Paint()
      ..shader = RadialGradient(
        colors: [
          const Color(0xFFFFD700).withOpacity(0.5),
          Colors.transparent,
        ],
      ).createShader(Rect.fromCircle(center: sealCenter, radius: sealRadius * 1.5));
    canvas.drawCircle(sealCenter, sealRadius * 1.5, sealGlow);

    // Seal base
    final sealPaint = Paint()
      ..shader = const RadialGradient(
        colors: [Color(0xFFFFD700), Color(0xFFFFB300), Color(0xFFFF8F00)],
        stops: [0.3, 0.7, 1.0],
      ).createShader(Rect.fromCircle(center: sealCenter, radius: sealRadius));
    canvas.drawCircle(sealCenter, sealRadius, sealPaint);

    // Metallic shine on seal
    final sealShine = Paint()
      ..color = Colors.white.withOpacity(0.4);
    canvas.drawCircle(
      Offset(sealCenter.dx - size.width * 0.03, sealCenter.dy - size.height * 0.02),
      size.width * 0.04,
      sealShine,
    );

    // Star on seal with 3D effect
    final starPath = Path();
    final starOuterRadius = size.width * 0.05;
    final starInnerRadius = size.width * 0.025;

    for (int i = 0; i < 5; i++) {
      final outerAngle = (i * 72 - 90) * math.pi / 180;
      final innerAngle = ((i * 72 - 90) + 36) * math.pi / 180;

      final outerX = sealCenter.dx + starOuterRadius * math.cos(outerAngle);
      final outerY = sealCenter.dy + starOuterRadius * math.sin(outerAngle);

      if (i == 0) {
        starPath.moveTo(outerX, outerY);
      } else {
        starPath.lineTo(outerX, outerY);
      }

      final innerX = sealCenter.dx + starInnerRadius * math.cos(innerAngle);
      final innerY = sealCenter.dy + starInnerRadius * math.sin(innerAngle);
      starPath.lineTo(innerX, innerY);
    }
    starPath.close();

    // Star shadow
    final starShadow = Paint()
      ..color = Colors.black.withOpacity(0.2);
    canvas.save();
    canvas.translate(1, 1);
    canvas.drawPath(starPath, starShadow);
    canvas.restore();

    // Star with gradient
    final starPaint = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFFFF6F00), Color(0xFFE65100)],
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
      ).createShader(starPath.getBounds());
    canvas.drawPath(starPath, starPaint);

    // Text lines on certificate
    final linePaint = Paint()
      ..shader = LinearGradient(
        colors: [
          Colors.white.withOpacity(0.7),
          Colors.white.withOpacity(0.5),
        ],
      ).createShader(Rect.fromLTWH(0, 0, size.width, size.height));

    for (int i = 0; i < 3; i++) {
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromLTWH(
            size.width * 0.34,
            size.height * (0.40 + i * 0.08),
            size.width * 0.22,
            size.height * 0.025,
          ),
          const Radius.circular(2),
        ),
        linePaint,
      );
    }

    // Ribbon with gradient
    final ribbonRect = Rect.fromLTWH(
      size.width * 0.34,
      size.height * 0.70,
      size.width * 0.10,
      size.height * 0.20,
    );
    final ribbonPaint = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFFEC407A), Color(0xFFD81B60)],
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
      ).createShader(ribbonRect);
    canvas.drawRRect(
      RRect.fromRectAndRadius(ribbonRect, const Radius.circular(4)),
      ribbonPaint,
    );

    // Ribbon highlight
    final ribbonHighlight = Paint()
      ..color = Colors.white.withOpacity(0.3);
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(
          size.width * 0.345,
          size.height * 0.705,
          size.width * 0.04,
          size.height * 0.10,
        ),
        const Radius.circular(2),
      ),
      ribbonHighlight,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

// ============================================================================
// 10. DOCUMENTS ILLUSTRATION - Enhanced with 3D folder
// ============================================================================
class DocumentsEnhancedIllustration extends StatelessWidget {
  const DocumentsEnhancedIllustration({super.key});

  @override
  Widget build(BuildContext context) {
    return CustomPaint(painter: DocumentsEnhancedPainter());
  }
}

class DocumentsEnhancedPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    // Folder shadow
    final folderShadow = Paint()
      ..color = Colors.black.withOpacity(0.2)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 8);
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(
          size.width * 0.29,
          size.height * 0.50,
          size.width * 0.47,
          size.height * 0.35,
        ),
        const Radius.circular(8),
      ),
      folderShadow,
    );

    // Folder tab with gradient
    final tabRect = Rect.fromLTWH(
      size.width * 0.27,
      size.height * 0.42,
      size.width * 0.22,
      size.height * 0.10,
    );
    final tabPaint = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFFC5E1A5), Color(0xFFAED581)],
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
      ).createShader(tabRect);
    canvas.drawRRect(
      RRect.fromRectAndRadius(tabRect, const Radius.circular(6)),
      tabPaint,
    );

    // Folder body with gradient
    final folderRect = Rect.fromLTWH(
      size.width * 0.27,
      size.height * 0.48,
      size.width * 0.47,
      size.height * 0.35,
    );
    final folderPaint = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFFAED581), Color(0xFF9CCC65)],
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
      ).createShader(folderRect);
    canvas.drawRRect(
      RRect.fromRectAndRadius(folderRect, const Radius.circular(8)),
      folderPaint,
    );

    // Folder highlight/shine
    final folderHighlight = Paint()
      ..shader = LinearGradient(
        colors: [
          Colors.white.withOpacity(0.3),
          Colors.transparent,
        ],
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
      ).createShader(folderRect);
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(
          size.width * 0.28,
          size.height * 0.49,
          size.width * 0.20,
          size.height * 0.15,
        ),
        const Radius.circular(6),
      ),
      folderHighlight,
    );

    // Document 2 (back document)
    final doc2Rect = Rect.fromLTWH(
      size.width * 0.31,
      size.height * 0.36,
      size.width * 0.17,
      size.height * 0.18,
    );
    final doc2Paint = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFFFFF9C4), Color(0xFFFFF59D)],
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
      ).createShader(doc2Rect);
    canvas.drawRRect(
      RRect.fromRectAndRadius(doc2Rect, const Radius.circular(5)),
      doc2Paint,
    );

    // Lines on back document
    final docLinePaint = Paint()
      ..color = const Color(0xFFCDDC39).withOpacity(0.5);
    for (int i = 0; i < 2; i++) {
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromLTWH(
            size.width * 0.33,
            size.height * (0.40 + i * 0.05),
            size.width * 0.10,
            size.height * 0.015,
          ),
          const Radius.circular(1),
        ),
        docLinePaint,
      );
    }

    // Document 1 (front document) with shadow
    final doc1Shadow = Paint()
      ..color = Colors.black.withOpacity(0.15)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 4);
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(
          size.width * 0.51,
          size.height * 0.35,
          size.width * 0.22,
          size.height * 0.20,
        ),
        const Radius.circular(5),
      ),
      doc1Shadow,
    );

    final doc1Rect = Rect.fromLTWH(
      size.width * 0.50,
      size.height * 0.33,
      size.width * 0.22,
      size.height * 0.20,
    );
    final doc1Paint = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFFFFFFFF), Color(0xFFFAFAFA)],
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
      ).createShader(doc1Rect);
    canvas.drawRRect(
      RRect.fromRectAndRadius(doc1Rect, const Radius.circular(5)),
      doc1Paint,
    );

    // Document border
    final doc1Border = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1
      ..color = const Color(0xFFE0E0E0);
    canvas.drawRRect(
      RRect.fromRectAndRadius(doc1Rect, const Radius.circular(5)),
      doc1Border,
    );

    // Lines on front document
    final frontLinePaint = Paint()
      ..color = const Color(0xFF9CCC65);
    for (int i = 0; i < 3; i++) {
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromLTWH(
            size.width * 0.53,
            size.height * (0.37 + i * 0.04),
            size.width * 0.14,
            size.height * 0.015,
          ),
          const Radius.circular(1),
        ),
        frontLinePaint,
      );
    }

    // Small icon on document (file icon)
    final iconPaint = Paint()
      ..color = const Color(0xFF81C784);
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(
          size.width * 0.62,
          size.height * 0.44,
          size.width * 0.06,
          size.height * 0.06,
        ),
        const Radius.circular(2),
      ),
      iconPaint,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

// ============================================================================
// 11. PENDING ILLUSTRATION - Enhanced with animated feel
// ============================================================================
class PendingEnhancedIllustration extends StatelessWidget {
  const PendingEnhancedIllustration({super.key});

  @override
  Widget build(BuildContext context) {
    return CustomPaint(painter: PendingEnhancedPainter());
  }
}

class PendingEnhancedPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width * 0.5, size.height * 0.50);
    final outerRadius = size.width * 0.21;

    // Clock shadow
    final clockShadow = Paint()
      ..color = Colors.black.withOpacity(0.2)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 10);
    canvas.drawCircle(
      Offset(center.dx + 2, center.dy + 3),
      outerRadius,
      clockShadow,
    );

    // Outer clock ring with gradient
    final outerPaint = Paint()
      ..shader = const RadialGradient(
        colors: [Color(0xFFF06292), Color(0xFFEC407A)],
      ).createShader(Rect.fromCircle(center: center, radius: outerRadius));
    canvas.drawCircle(center, outerRadius, outerPaint);

    // Clock face (white) with gradient
    final faceRadius = size.width * 0.17;
    final facePaint = Paint()
      ..shader = const RadialGradient(
        colors: [Color(0xFFFFFFFF), Color(0xFFFAFAFA)],
      ).createShader(Rect.fromCircle(center: center, radius: faceRadius));
    canvas.drawCircle(center, faceRadius, facePaint);

    // Clock markings (12, 3, 6, 9)
    final markPaint = Paint()
      ..color = const Color(0xFFEC407A).withOpacity(0.3)
      ..style = PaintingStyle.fill;

    for (int i = 0; i < 12; i++) {
      if (i % 3 == 0) {
        final angle = (i * 30 - 90) * math.pi / 180;
        final x = center.dx + (faceRadius * 0.85) * math.cos(angle);
        final y = center.dy + (faceRadius * 0.85) * math.sin(angle);
        canvas.drawCircle(Offset(x, y), size.width * 0.015, markPaint);
      }
    }

    // Center dot with gradient
    final dotPaint = Paint()
      ..shader = const RadialGradient(
        colors: [Color(0xFFEC407A), Color(0xFFD81B60)],
      ).createShader(Rect.fromCircle(center: center, radius: size.width * 0.03));
    canvas.drawCircle(center, size.width * 0.03, dotPaint);

    // Hour hand with shadow
    final hourHandShadow = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 4
      ..color = Colors.black.withOpacity(0.1)
      ..strokeCap = StrokeCap.round;
    canvas.drawLine(
      center,
      Offset(center.dx + 1, center.dy - faceRadius * 0.45 + 1),
      hourHandShadow,
    );

    final hourHandPaint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 3.5
      ..shader = const LinearGradient(
        colors: [Color(0xFFEC407A), Color(0xFFD81B60)],
        begin: Alignment.bottomCenter,
        end: Alignment.topCenter,
      ).createShader(Rect.fromPoints(
        center,
        Offset(center.dx, center.dy - faceRadius * 0.45),
      ))
      ..strokeCap = StrokeCap.round;
    canvas.drawLine(
      center,
      Offset(center.dx, center.dy - faceRadius * 0.45),
      hourHandPaint,
    );

    // Minute hand with shadow
    canvas.drawLine(
      center,
      Offset(center.dx + faceRadius * 0.65 + 1, center.dy + 1),
      hourHandShadow,
    );

    final minuteHandPaint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 3
      ..shader = const LinearGradient(
        colors: [Color(0xFFEC407A), Color(0xFFD81B60)],
        begin: Alignment.centerLeft,
        end: Alignment.centerRight,
      ).createShader(Rect.fromPoints(
        center,
        Offset(center.dx + faceRadius * 0.65, center.dy),
      ))
      ..strokeCap = StrokeCap.round;
    canvas.drawLine(
      center,
      Offset(center.dx + faceRadius * 0.65, center.dy),
      minuteHandPaint,
    );

    // Notification dots with glow
    final notificationPositions = [
      {'x': 0.72, 'y': 0.32, 'size': 0.045},
      {'x': 0.78, 'y': 0.40, 'size': 0.040},
      {'x': 0.75, 'y': 0.49, 'size': 0.035},
    ];

    for (var dot in notificationPositions) {
      final dotCenter = Offset(
        size.width * (dot['x'] as double),
        size.height * (dot['y'] as double),
      );
      final dotSize = size.width * (dot['size'] as double);

      // Glow
      final dotGlow = Paint()
        ..shader = RadialGradient(
          colors: [
            const Color(0xFFFF5252).withOpacity(0.6),
            Colors.transparent,
          ],
        ).createShader(Rect.fromCircle(center: dotCenter, radius: dotSize * 2));
      canvas.drawCircle(dotCenter, dotSize * 2, dotGlow);

      // Solid dot
      final dotSolid = Paint()
        ..shader = const RadialGradient(
          colors: [Color(0xFFFF5252), Color(0xFFE53935)],
        ).createShader(Rect.fromCircle(center: dotCenter, radius: dotSize));
      canvas.drawCircle(dotCenter, dotSize, dotSolid);

      // Highlight
      final dotHighlight = Paint()
        ..color = Colors.white.withOpacity(0.5);
      canvas.drawCircle(
        Offset(dotCenter.dx - dotSize * 0.3, dotCenter.dy - dotSize * 0.3),
        dotSize * 0.3,
        dotHighlight,
      );
    }

    // Hourglass silhouette with gradient
    final hourglassPath = Path();
    hourglassPath.moveTo(size.width * 0.24, size.height * 0.38);
    hourglassPath.lineTo(size.width * 0.36, size.height * 0.38);
    hourglassPath.lineTo(size.width * 0.32, size.height * 0.50);
    hourglassPath.lineTo(size.width * 0.36, size.height * 0.62);
    hourglassPath.lineTo(size.width * 0.24, size.height * 0.62);
    hourglassPath.lineTo(size.width * 0.28, size.height * 0.50);
    hourglassPath.close();

    final hourglassPaint = Paint()
      ..shader = LinearGradient(
        colors: [
          const Color(0xFFEC407A).withOpacity(0.4),
          const Color(0xFFE91E63).withOpacity(0.2),
        ],
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
      ).createShader(hourglassPath.getBounds());
    canvas.drawPath(hourglassPath, hourglassPaint);

    // Sand in hourglass
    final sandPaint = Paint()
      ..color = const Color(0xFFFF9800).withOpacity(0.6);
    canvas.drawPath(
      Path()
        ..moveTo(size.width * 0.28, size.height * 0.50)
        ..lineTo(size.width * 0.32, size.height * 0.50)
        ..lineTo(size.width * 0.32, size.height * 0.58)
        ..lineTo(size.width * 0.28, size.height * 0.58)
        ..close(),
      sandPaint,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
