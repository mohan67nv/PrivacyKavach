"""
Model Converter - PyTorch to TFLite
Converts trained PyTorch models to TensorFlow Lite for mobile deployment
"""

import os
import torch
import numpy as np


def pytorch_to_onnx(
    model: torch.nn.Module,
    output_path: str,
    input_shape: tuple = (1, 3, 224, 224),
):
    """Convert PyTorch model to ONNX format"""
    model.eval()
    
    # Create dummy input
    dummy_input = torch.randn(*input_shape)
    
    # Export to ONNX
    torch.onnx.export(
        model,
        dummy_input,
        output_path,
        export_params=True,
        opset_version=12,
        do_constant_folding=True,
        input_names=["input"],
        output_names=["output"],
        dynamic_axes={
            "input": {0: "batch_size"},
            "output": {0: "batch_size"},
        },
    )
    
    print(f"✅ ONNX model saved to {output_path}")
    return output_path


def onnx_to_tflite(
    onnx_path: str,
    output_path: str,
    quantize: bool = True,
):
    """Convert ONNX model to TFLite format"""
    try:
        import onnx
        from onnx_tf.backend import prepare
        import tensorflow as tf
    except ImportError:
        raise ImportError("Please install onnx, onnx-tf, and tensorflow")
    
    # Load ONNX model
    onnx_model = onnx.load(onnx_path)
    
    # Convert to TensorFlow
    tf_rep = prepare(onnx_model)
    
    # Save as SavedModel
    savedmodel_path = output_path.replace(".tflite", "_savedmodel")
    tf_rep.export_graph(savedmodel_path)
    
    # Convert to TFLite
    converter = tf.lite.TFLiteConverter.from_saved_model(savedmodel_path)
    
    if quantize:
        converter.optimizations = [tf.lite.Optimize.DEFAULT]
        converter.target_spec.supported_types = [tf.float16]
    
    tflite_model = converter.convert()
    
    # Save TFLite model
    with open(output_path, "wb") as f:
        f.write(tflite_model)
    
    print(f"✅ TFLite model saved to {output_path}")
    
    # Clean up
    import shutil
    shutil.rmtree(savedmodel_path, ignore_errors=True)
    
    return output_path


def convert_pytorch_to_tflite(
    model: torch.nn.Module,
    output_dir: str,
    model_name: str = "pii_classifier",
    quantize: bool = True,
):
    """
    Full conversion pipeline: PyTorch -> ONNX -> TFLite
    
    Args:
        model: PyTorch model to convert
        output_dir: Directory to save converted models
        model_name: Name for output files
        quantize: Whether to quantize the TFLite model
    
    Returns:
        Path to TFLite model
    """
    os.makedirs(output_dir, exist_ok=True)
    
    # Step 1: PyTorch to ONNX
    onnx_path = os.path.join(output_dir, f"{model_name}.onnx")
    pytorch_to_onnx(model, onnx_path)
    
    # Step 2: ONNX to TFLite
    tflite_path = os.path.join(output_dir, f"{model_name}.tflite")
    onnx_to_tflite(onnx_path, tflite_path, quantize=quantize)
    
    # Clean up ONNX file
    os.remove(onnx_path)
    
    return tflite_path


def validate_tflite_model(tflite_path: str, test_image_path: str = None):
    """Validate TFLite model output"""
    try:
        import tensorflow as tf
        from PIL import Image
    except ImportError:
        raise ImportError("Please install tensorflow and Pillow")
    
    # Load TFLite model
    interpreter = tf.lite.Interpreter(model_path=tflite_path)
    interpreter.allocate_tensors()
    
    input_details = interpreter.get_input_details()
    output_details = interpreter.get_output_details()
    
    print(f"📊 Model Info:")
    print(f"  Input shape: {input_details[0]['shape']}")
    print(f"  Input dtype: {input_details[0]['dtype']}")
    print(f"  Output shape: {output_details[0]['shape']}")
    
    # Test with dummy input
    input_shape = input_details[0]['shape']
    test_input = np.random.randn(*input_shape).astype(np.float32)
    
    interpreter.set_tensor(input_details[0]['index'], test_input)
    interpreter.invoke()
    
    output = interpreter.get_tensor(output_details[0]['index'])
    print(f"  Test output shape: {output.shape}")
    print(f"  Test output sum: {output.sum():.4f}")
    
    return True


if __name__ == "__main__":
    from pii_classifier import get_model
    
    # Example usage
    model = get_model(pretrained=True)
    
    convert_pytorch_to_tflite(
        model=model,
        output_dir="checkpoints",
        model_name="pii_classifier_v1",
        quantize=True,
    )
