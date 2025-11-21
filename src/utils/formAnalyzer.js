import { getKeypointByName, calculateAngle } from './poseDetection';

export function analyzeSquatForm(pose) {
  if (!pose) return null;

  const issues = [];
  const metrics = {};

  // Get key body points
  const leftHip = getKeypointByName(pose, 'left_hip');
  const rightHip = getKeypointByName(pose, 'right_hip');
  const leftKnee = getKeypointByName(pose, 'left_knee');
  const rightKnee = getKeypointByName(pose, 'right_knee');
  const leftAnkle = getKeypointByName(pose, 'left_ankle');
  const rightAnkle = getKeypointByName(pose, 'right_ankle');
  const leftShoulder = getKeypointByName(pose, 'left_shoulder');
  const rightShoulder = getKeypointByName(pose, 'right_shoulder');

  const minConfidence = 0.3;

  // Check knee alignment
  if (leftHip?.score > minConfidence && leftKnee?.score > minConfidence && leftAnkle?.score > minConfidence) {
    const leftKneeAngle = calculateAngle(leftHip, leftKnee, leftAnkle);
    metrics.leftKneeAngle = Math.round(leftKneeAngle);

    if (leftKneeAngle < 90) {
      issues.push({
        severity: 'good',
        message: 'Good depth on left leg'
      });
    } else if (leftKneeAngle < 120) {
      issues.push({
        severity: 'warning',
        message: 'Try to squat deeper (left leg)'
      });
    }

    // Check if knee goes past toes
    if (leftKnee.x > leftAnkle.x + 50) {
      issues.push({
        severity: 'error',
        message: 'Left knee passing toes - push hips back'
      });
    }
  }

  if (rightHip?.score > minConfidence && rightKnee?.score > minConfidence && rightAnkle?.score > minConfidence) {
    const rightKneeAngle = calculateAngle(rightHip, rightKnee, rightAnkle);
    metrics.rightKneeAngle = Math.round(rightKneeAngle);

    if (rightKnee.x > rightAnkle.x + 50) {
      issues.push({
        severity: 'error',
        message: 'Right knee passing toes - push hips back'
      });
    }
  }

  // Check back alignment
  if (leftShoulder?.score > minConfidence && leftHip?.score > minConfidence) {
    const backAngle = Math.abs(leftShoulder.x - leftHip.x);
    if (backAngle < 20) {
      issues.push({
        severity: 'good',
        message: 'Good upright torso position'
      });
    } else if (backAngle > 60) {
      issues.push({
        severity: 'warning',
        message: 'Keep chest up and back straight'
      });
    }
  }

  return {
    exercise: 'Squat',
    issues: issues.length > 0 ? issues : [{ severity: 'good', message: 'Form looks good!' }],
    metrics
  };
}

export function analyzeDeadliftForm(pose) {
  if (!pose) return null;

  const issues = [];
  const metrics = {};

  const leftShoulder = getKeypointByName(pose, 'left_shoulder');
  const leftHip = getKeypointByName(pose, 'left_hip');
  const leftKnee = getKeypointByName(pose, 'left_knee');
  const leftAnkle = getKeypointByName(pose, 'left_ankle');

  const minConfidence = 0.3;

  // Check hip hinge angle
  if (leftShoulder?.score > minConfidence && leftHip?.score > minConfidence && leftKnee?.score > minConfidence) {
    const hipAngle = calculateAngle(leftShoulder, leftHip, leftKnee);
    metrics.hipAngle = Math.round(hipAngle);

    if (hipAngle < 80) {
      issues.push({
        severity: 'warning',
        message: 'Hips too low - this is not a squat'
      });
    } else if (hipAngle > 160) {
      issues.push({
        severity: 'error',
        message: 'Bend at the hips more'
      });
    } else {
      issues.push({
        severity: 'good',
        message: 'Good hip hinge angle'
      });
    }
  }

  // Check back straightness
  if (leftShoulder?.score > minConfidence && leftHip?.score > minConfidence) {
    const backAngle = Math.atan2(
      leftHip.y - leftShoulder.y,
      leftHip.x - leftShoulder.x
    ) * (180 / Math.PI);

    metrics.backAngle = Math.round(Math.abs(backAngle));

    if (Math.abs(backAngle) < 10) {
      issues.push({
        severity: 'warning',
        message: 'Keep your back straight, avoid rounding'
      });
    }
  }

  return {
    exercise: 'Deadlift',
    issues: issues.length > 0 ? issues : [{ severity: 'good', message: 'Form looks good!' }],
    metrics
  };
}

export function analyzeRunningForm(pose) {
  if (!pose) return null;

  const issues = [];
  const metrics = {};

  const nose = getKeypointByName(pose, 'nose');
  const leftHip = getKeypointByName(pose, 'left_hip');
  const rightHip = getKeypointByName(pose, 'right_hip');
  const leftKnee = getKeypointByName(pose, 'left_knee');
  const rightKnee = getKeypointByName(pose, 'right_knee');
  const leftAnkle = getKeypointByName(pose, 'left_ankle');
  const rightAnkle = getKeypointByName(pose, 'right_ankle');

  const minConfidence = 0.3;

  // Check posture (head over hips)
  if (nose?.score > minConfidence && leftHip?.score > minConfidence) {
    const postureLean = nose.x - leftHip.x;
    metrics.postureLean = Math.round(Math.abs(postureLean));

    if (Math.abs(postureLean) < 20) {
      issues.push({
        severity: 'good',
        message: 'Good upright posture'
      });
    } else if (postureLean > 40) {
      issues.push({
        severity: 'warning',
        message: 'Leaning too far forward'
      });
    } else if (postureLean < -40) {
      issues.push({
        severity: 'warning',
        message: 'Leaning back - lean slightly forward'
      });
    }
  }

  // Check stride (foot strike)
  if (leftKnee?.score > minConfidence && leftAnkle?.score > minConfidence && leftHip?.score > minConfidence) {
    if (leftAnkle.x > leftHip.x + 100) {
      issues.push({
        severity: 'warning',
        message: 'Overstriding detected - land under your hips'
      });
    }
  }

  // Check knee lift
  if (leftHip?.score > minConfidence && leftKnee?.score > minConfidence) {
    const kneeLift = leftHip.y - leftKnee.y;
    metrics.kneeLift = Math.round(Math.abs(kneeLift));

    if (kneeLift > 100) {
      issues.push({
        severity: 'good',
        message: 'Good knee drive'
      });
    }
  }

  return {
    exercise: 'Running',
    issues: issues.length > 0 ? issues : [{ severity: 'good', message: 'Form looks good!' }],
    metrics
  };
}

export function analyzeForm(pose, exerciseType = 'auto') {
  if (!pose) return null;

  // Auto-detect exercise type based on pose characteristics
  if (exerciseType === 'auto') {
    const leftKnee = getKeypointByName(pose, 'left_knee');
    const rightKnee = getKeypointByName(pose, 'right_knee');
    const leftHip = getKeypointByName(pose, 'left_hip');
    const rightHip = getKeypointByName(pose, 'right_hip');
    const leftAnkle = getKeypointByName(pose, 'left_ankle');
    const rightAnkle = getKeypointByName(pose, 'right_ankle');
    const leftShoulder = getKeypointByName(pose, 'left_shoulder');

    const minConfidence = 0.3;

    // PRIORITY 1: Running detection - most dynamic movement
    // Check for asymmetric leg positions (one leg lifted/extended)
    if (leftKnee?.score > minConfidence && rightKnee?.score > minConfidence) {
      const legHeightDiff = Math.abs(leftKnee.y - rightKnee.y);
      const legHorizontalDiff = Math.abs(leftKnee.x - rightKnee.x);

      console.log('Leg positions - Height diff:', legHeightDiff, 'Horizontal diff:', legHorizontalDiff);

      // Running: significant vertical difference OR horizontal stride (lowered thresholds)
      if (legHeightDiff > 40 || legHorizontalDiff > 50) {
        console.log('✓ Detected: Running (leg diff:', legHeightDiff, 'horizontal:', legHorizontalDiff, ')');
        return analyzeRunningForm(pose);
      }
    }

    // Check ankle positions for running stride
    if (leftAnkle?.score > minConfidence && rightAnkle?.score > minConfidence) {
      const ankleHeightDiff = Math.abs(leftAnkle.y - rightAnkle.y);
      const ankleHorizontalDiff = Math.abs(leftAnkle.x - rightAnkle.x);

      console.log('Ankle positions - Height diff:', ankleHeightDiff, 'Horizontal diff:', ankleHorizontalDiff);

      // Running: feet at different positions
      if (ankleHeightDiff > 30 || ankleHorizontalDiff > 80) {
        console.log('✓ Detected: Running (ankle stride)');
        return analyzeRunningForm(pose);
      }
    }

    // Check for forward lean (common in running)
    if (leftHip?.score > minConfidence && leftShoulder?.score > minConfidence && leftAnkle?.score > minConfidence) {
      const torsoLean = Math.abs(leftShoulder.x - leftHip.x);
      const bodyUpright = Math.abs(leftHip.x - leftAnkle.x);

      console.log('Torso lean:', torsoLean, 'Body upright:', bodyUpright);

      // If torso is leaning forward significantly and body is relatively upright = running
      if (torsoLean > 20 && bodyUpright < 60) {
        console.log('✓ Detected: Running (forward lean)');
        return analyzeRunningForm(pose);
      }
    }

    // PRIORITY 2: Squat detection - deep knee bend with upright torso
    if (leftKnee && leftHip && leftAnkle) {
      const leftKneeAngle = calculateAngle(leftHip, leftKnee, leftAnkle);

      console.log('Knee angle:', leftKneeAngle);

      // Squat: deep knee bend with hips below shoulders
      if (leftKneeAngle < 120) {
        // Check if torso is relatively upright (not bent over like deadlift)
        if (leftShoulder && Math.abs(leftShoulder.x - leftHip.x) < 40) {
          console.log('⚠ Detected: Squat (knee angle:', leftKneeAngle, ')');
          return analyzeSquatForm(pose);
        } else {
          console.log('Squat rejected - torso not upright');
        }
      }
    }

    // PRIORITY 3: Deadlift detection - bent over with hips high
    if (leftShoulder?.score > minConfidence && leftHip?.score > minConfidence && leftKnee?.score > minConfidence) {
      const hipAngle = calculateAngle(leftShoulder, leftHip, leftKnee);

      // Deadlift: bent at hips (hip angle between 80-160 degrees)
      if (hipAngle > 80 && hipAngle < 160) {
        // Check if bent over (shoulder behind hip)
        const bentOver = leftHip.x - leftShoulder.x;
        if (bentOver > 20) {
          console.log('Detected: Deadlift (hip angle:', hipAngle, ')');
          return analyzeDeadliftForm(pose);
        }
      }
    }

    console.log('No specific exercise detected, defaulting to Running');
  }

  // Default to running for videos
  return analyzeRunningForm(pose);
}
