import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import '../../../core/theme/app_theme.dart';

class FeatureCard extends StatelessWidget {
  final String title;
  final String subtext;
  final String svgAsset;
  final VoidCallback onTap;
  final String? chipLabel;
  final Widget? illustration; // New parameter for optional custom illustration widget

  const FeatureCard({
    super.key,
    required this.title,
    required this.subtext,
    required this.svgAsset,
    required this.onTap,
    this.chipLabel,
    this.illustration,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(18),
      child: Ink(
        decoration: BoxDecoration(
          color: AppTheme.surfaceColor(context),
          borderRadius: BorderRadius.circular(18),
          border: Border.all(
            color: AppTheme.borderColor(context).withValues(alpha: 0.6),
            width: 1,
          ),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: 0.05),
              blurRadius: 10,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10), // Reduced Padding
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              // Left text content
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    if (chipLabel != null)
                      Padding(
                        padding: const EdgeInsets.only(bottom: 4),
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                          decoration: BoxDecoration(
                            color: AppTheme.primary.withValues(alpha: 0.1),
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: Text(
                            chipLabel!,
                            style: AppTheme.bodyXs.copyWith(
                              color: AppTheme.primary,
                              fontSize: 8,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ),
                      ),
                    Text(
                      title,
                      style: AppTheme.h3.copyWith(
                        fontSize: 15, // Slightly smaller font
                        fontWeight: FontWeight.w700,
                        color: AppTheme.primaryTextColor(context),
                      ),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                    const SizedBox(height: 2),
                    Text(
                      subtext,
                      style: AppTheme.bodyXs.copyWith(
                        fontSize: 12, // Slightly smaller font
                        height: 1.1,
                        color: AppTheme.secondaryTextColor(context),
                      ),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ],
                ),
              ),

              const SizedBox(width: 8),

              // Right illustration (Custom Widget OR SVG)
              SizedBox(
                 width: 56, // Slightly larger for custom illustrations
                 height: 56,
                child: illustration ?? SvgPicture.asset(
                  svgAsset,
                  fit: BoxFit.contain,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

