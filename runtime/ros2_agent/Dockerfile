ARG ROS_DISTRO=humble
FROM ros:${ROS_DISTRO}-ros-base

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3-colcon-common-extensions \
    liburdfdom-tools \
    && rm -rf /var/lib/apt/lists/*

RUN useradd -m -s /bin/bash academy
USER academy
WORKDIR /home/academy/ros2_ws

COPY --chown=academy:academy agent.py /opt/ros_academy/agent.py
ENV ROS_ACADEMY_WORKSPACE=/home/academy/ros2_ws

EXPOSE 8765
ENTRYPOINT ["/bin/bash", "-lc", "source /opt/ros/${ROS_DISTRO}/setup.bash && python3 /opt/ros_academy/agent.py"]
