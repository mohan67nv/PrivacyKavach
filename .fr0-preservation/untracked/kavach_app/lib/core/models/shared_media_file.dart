// Temporary placeholder for receive_sharing_intent SharedMediaFile
// TODO: Re-enable receive_sharing_intent plugin once build issues are resolved

class SharedMediaFile {
  final String path;
  final String? thumbnail;
  final int? duration;
  final String type;

  SharedMediaFile(
    this.path, {
    this.thumbnail,
    this.duration,
    this.type = 'image',
  });
}
