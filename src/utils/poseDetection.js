import * as poseDetection from '@tensorflow-models/pose-detection';
import * as tf from '@tensorflow/tfjs-core';
import '@tensorflow/tfjs-backend-webgl';

let detector = null;
let isInitialized = false;

export async function initializePoseDetector() {
  if (detector) return detector;

  try {
    // Initialize TensorFlow.js backend
    if (!isInitialized) {
      await tf.setBackend('webgl');
      await tf.ready();
      isInitialized = true;
      console.log('TensorFlow.js backend initialized:', tf.getBackend());
    }

    // Create pose detector with Thunder model for better accuracy
    const model = poseDetection.SupportedModels.MoveNet;
    detector = await poseDetection.createDetector(model, {
      modelType: poseDetection.movenet.modelType.SINGLEPOSE_THUNDER,
    });

    console.log('Pose detector created successfully');
    return detector;
  } catch (error) {
    console.error('Error initializing pose detector:', error);
    throw error;
  }
}

export async function detectPose(videoElement) {
  if (!detector) {
    detector = await initializePoseDetector();
  }

  try {
    const poses = await detector.estimatePoses(videoElement);
    return poses.length > 0 ? poses[0] : null;
  } catch (error) {
    console.error('Error detecting pose:', error);
    return null;
  }
}

export function drawPose(ctx, pose, videoWidth, videoHeight) {
  if (!pose || !pose.keypoints) return;

  const keypoints = pose.keypoints;
  const minConfidence = 0.2; // Lower threshold for more visible skeleton

  // Draw keypoints (larger and brighter)
  ctx.fillStyle = '#00ff00';
  keypoints.forEach((keypoint) => {
    if (keypoint.score > minConfidence) {
      ctx.beginPath();
      ctx.arc(keypoint.x, keypoint.y, 6, 0, 2 * Math.PI);
      ctx.fill();
      // Add a white center for better visibility
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(keypoint.x, keypoint.y, 3, 0, 2 * Math.PI);
      ctx.fill();
      ctx.fillStyle = '#00ff00';
    }
  });

  // Draw skeleton connections (thicker lines)
  ctx.strokeStyle = '#00ff00';
  ctx.lineWidth = 3;

  const connections = [
    // Face
    [0, 1], [0, 2], [1, 3], [2, 4],
    // Body
    [5, 6], [5, 7], [7, 9], [6, 8], [8, 10],
    [5, 11], [6, 12], [11, 12],
    // Legs
    [11, 13], [13, 15], [12, 14], [14, 16]
  ];

  connections.forEach(([start, end]) => {
    const kp1 = keypoints[start];
    const kp2 = keypoints[end];

    if (kp1 && kp2 && kp1.score > minConfidence && kp2.score > minConfidence) {
      ctx.beginPath();
      ctx.moveTo(kp1.x, kp1.y);
      ctx.lineTo(kp2.x, kp2.y);
      ctx.stroke();
    }
  });
}

export function getKeypointByName(pose, name) {
  if (!pose || !pose.keypoints) return null;

  const keypointMap = {
    'nose': 0,
    'left_eye': 1,
    'right_eye': 2,
    'left_ear': 3,
    'right_ear': 4,
    'left_shoulder': 5,
    'right_shoulder': 6,
    'left_elbow': 7,
    'right_elbow': 8,
    'left_wrist': 9,
    'right_wrist': 10,
    'left_hip': 11,
    'right_hip': 12,
    'left_knee': 13,
    'right_knee': 14,
    'left_ankle': 15,
    'right_ankle': 16
  };

  const index = keypointMap[name];
  return index !== undefined ? pose.keypoints[index] : null;
}

export function calculateAngle(point1, point2, point3) {
  if (!point1 || !point2 || !point3) return null;

  const angle1 = Math.atan2(point1.y - point2.y, point1.x - point2.x);
  const angle2 = Math.atan2(point3.y - point2.y, point3.x - point2.x);

  let angle = Math.abs(angle1 - angle2) * (180 / Math.PI);
  if (angle > 180) angle = 360 - angle;

  return angle;
}
