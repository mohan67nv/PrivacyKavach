import 'package:flutter/material.dart';
import '../theme/app_theme.dart';

/// Grid background widget matching web portal's Supabase-style design
/// BARELY VISIBLE grid with radial gradient mask - matching homepage
class GridBackground extends StatelessWidget {
  final Widget child;

  const GridBackground({
    super.key,
    required this.child,
  });

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        // Base background
        Container(color: AppTheme.bg),

        // Grid pattern with mask - BARELY VISIBLE
        Positioned.fill(
          child: CustomPaint(
            painter: GridPainter(),
          ),
        ),

        // Content
        child,
      ],
    );
  }
}

class GridPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    // VERY SUBTLE grid - matching web portal's barely visible grid
    final paint = Paint()
      ..color = AppTheme.border.withValues(alpha: 0.15) // Much more subtle - barely visible
      ..strokeWidth = 0.5
      ..style = PaintingStyle.stroke;

    const gridSize = 24.0; // Matching web's 24px grid

    // Draw vertical lines
    for (double x = 0; x < size.width; x += gridSize) {
      canvas.drawLine(
        Offset(x, 0),
        Offset(x, size.height),
        paint,
      );
    }

    // Draw horizontal lines
    for (double y = 0; y < size.height; y += gridSize) {
      canvas.drawLine(
        Offset(0, y),
        Offset(size.width, y),
        paint,
      );
    }

    // Apply radial gradient mask effect (fading at edges)
    final maskRect = Rect.fromLTWH(0, 0, size.width, size.height);
    final maskPaint = Paint()
      ..shader = RadialGradient(
        center: const Alignment(0.0, -0.5),
        radius: 1.0,
        colors: [
          Colors.white.withValues(alpha: 0.6),
          Colors.white.withValues(alpha: 0.2),
          Colors.transparent,
        ],
        stops: const [0.0, 0.5, 1.0],
      ).createShader(maskRect)
      ..blendMode = BlendMode.dstIn;

    canvas.saveLayer(maskRect, Paint());
    canvas.drawRect(maskRect, paint);
    canvas.drawRect(maskRect, maskPaint);
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
