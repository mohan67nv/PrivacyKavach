import 'package:flutter/material.dart';
import '../../../core/theme/app_theme.dart';

class ScoreRingWidget extends StatelessWidget {
  final int score;
  final double size;
  final double strokeWidth;

  const ScoreRingWidget({
    super.key,
    required this.score,
    this.size = 160.0,
    this.strokeWidth = 14.0,
  });

  Color _getScoreColor(BuildContext context, int currentScore) {
    if (currentScore >= 80) return AppTheme.success;
    if (currentScore >= 50) return AppTheme.warning;
    return AppTheme.error;
  }

  @override
  Widget build(BuildContext context) {
    final color = _getScoreColor(context, score);

    return SizedBox(
      width: size,
      height: size,
      child: Stack(
        alignment: Alignment.center,
        children: [
          // Background ring
          SizedBox(
            width: size,
            height: size,
            child: CircularProgressIndicator(
              value: 1.0,
              strokeWidth: strokeWidth,
              color: AppTheme.borderColor(context),
            ),
          ),
          // Foreground ring
          SizedBox(
            width: size,
            height: size,
            child: CircularProgressIndicator(
              value: score / 100.0,
              strokeWidth: strokeWidth,
              color: color,
              backgroundColor: Colors.transparent,
              strokeCap: StrokeCap.round,
            ),
          ),
          // Center text
          Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                score.toString(),
                style: AppTheme.h1.copyWith(
                  fontSize: size * 0.3,
                  color: AppTheme.primaryTextColor(context),
                  height: 1.0,
                ),
              ),
              Text(
                '/ 100',
                style: AppTheme.bodySm.copyWith(
                  color: AppTheme.secondaryTextColor(context),
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
