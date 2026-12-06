# M5 release review: Robot Simulation Studio

- Motion & control: differential-drive kinematics, encoder odometry, wheel-speed PID, waypoint tracking, Mecanum and Ackermann.
- Sensors & mapping: ideal LiDAR, yaw-gyro bias, ultrasonic time of flight and two-view occupancy mapping.
- Planning & navigation: swept footprint, A* versus Dijkstra and an integrated mission that stops on unknown/blocked routes and only resumes after a new plan.
- UX: one grouped catalog, one active lab, keyboard navigation, mobile layout, no changes to M4 routes or learner storage.
- The integrated mission reuses the existing four-neighbor shortest-path model; a separate simulation step checks the next move again. No real ROS, hardware, SLAM, or safety validation.

Run the locked install, unit suite, build and development/production browser journeys on the same review commit. Do not mark hosted or deployment checks complete without exact-SHA evidence.

## Industrial AMR asset

Original text-generated Meshy T2 visual model; no vendor photos, logos, or CAD were used. References: [OMRON LD series](https://robotics.omron.com/products/mobile-robots/ld-series/) for industrial bumper and sensing cues, and [Meshy output rights](https://help.meshy.ai/en/articles/10137554-what-is-the-ownership-of-the-generated-models) for asset use. Attribution: model created with Meshy. Its generated-asset rights follow applicable Meshy terms (CC BY 4.0 where the account's free-plan license applies; paid-plan output is owned by the account holder). Blender inspection renders were made from the same GLB. The mesh is untextured, not CAD, not rigged, and not the collision geometry; do not infer wheel count or placements for a build from it.
