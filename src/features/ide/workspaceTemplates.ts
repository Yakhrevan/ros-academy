export type IdeLanguage = 'cpp' | 'python' | 'xml' | 'yaml' | 'cmake';

export interface IdeFile {
  readonly path: string;
  readonly language: IdeLanguage;
  readonly content: string;
}

export const DEFAULT_IDE_FILES: readonly IdeFile[] = [
  {
    path: 'package.xml',
    language: 'xml',
    content: `<?xml version="1.0"?>
<package format="3">
  <name>diff_drive_controller</name>
  <version>0.2.0</version>
  <description>ROS 2 Humble/Jazzy differential-drive velocity & odometry node</description>
  <maintainer email="robotics@ros-academy.local">ROS Academy</maintainer>
  <license>Apache-2.0</license>

  <buildtool_depend>ament_cmake</buildtool_depend>
  <depend>rclcpp</depend>
  <depend>rclpy</depend>
  <depend>geometry_msgs</depend>
  <depend>nav_msgs</depend>
  <depend>tf2_ros</depend>

  <export>
    <build_type>ament_cmake</build_type>
  </export>
</package>
`,
  },
  {
    path: 'CMakeLists.txt',
    language: 'cmake',
    content: `cmake_minimum_required(VERSION 3.16)
project(diff_drive_controller)

if(CMAKE_COMPILER_IS_GNUCXX OR CMAKE_CXX_COMPILER_ID MATCHES "Clang")
  add_compile_options(-Wall -Wextra -Wpedantic)
endif()

find_package(ament_cmake REQUIRED)
find_package(rclcpp REQUIRED)
find_package(geometry_msgs REQUIRED)
find_package(nav_msgs REQUIRED)

add_executable(diff_drive_node src/diff_drive_node.cpp)
ament_target_dependencies(diff_drive_node rclcpp geometry_msgs nav_msgs)

install(TARGETS diff_drive_node DESTINATION lib/\${PROJECT_NAME})
install(DIRECTORY launch config urdf DESTINATION share/\${PROJECT_NAME})

ament_package()
`,
  },
  {
    path: 'src/diff_drive_node.cpp',
    language: 'cpp',
    content: `#include <algorithm>
#include <chrono>
#include <memory>
#include "rclcpp/rclcpp.hpp"
#include "geometry_msgs/msg/twist.hpp"

using namespace std::chrono_literals;

class DiffDriveNode : public rclcpp::Node {
public:
  DiffDriveNode() : Node("diff_drive_node") {
    this->declare_parameter<double>("max_linear_vel", 1.2);
    this->declare_parameter<double>("wheel_base", 0.36);

    cmd_sub_ = this->create_subscription<geometry_msgs::msg::Twist>(
      "/cmd_vel", 10,
      [this](const geometry_msgs::msg::Twist::SharedPtr msg) {
        const double max_v = this->get_parameter("max_linear_vel").as_double();
        const double v = std::clamp(msg->linear.x, -max_v, max_v);
        RCLCPP_DEBUG(this->get_logger(), "Clamped cmd_vel v=%.3f m/s", v);
      });
  }

private:
  rclcpp::Subscription<geometry_msgs::msg::Twist>::SharedPtr cmd_sub_;
};

int main(int argc, char** argv) {
  rclcpp::init(argc, argv);
  rclcpp::spin(std::make_shared<DiffDriveNode>());
  rclcpp::shutdown();
  return 0;
}
`,
  },
  {
    path: 'scripts/odom_publisher.py',
    language: 'python',
    content: `import math
import rclpy
from rclpy.node import Node
from nav_msgs.msg import Odometry

class OdomPublisher(Node):
    def __init__(self):
        super().__init__('odom_publisher')
        self.pub = self.create_publisher(Odometry, '/odom', 10)
        self.timer = self.create_timer(0.05, self.on_timer)
        self.x = 0.0
        self.yaw = 0.0

    def on_timer(self):
        msg = Odometry()
        msg.header.frame_id = 'odom'
        msg.child_frame_id = 'base_link'
        msg.pose.pose.position.x = self.x
        msg.pose.pose.orientation.z = math.sin(self.yaw * 0.5)
        msg.pose.pose.orientation.w = math.cos(self.yaw * 0.5)
        self.pub.publish(msg)

def main(args=None):
    rclpy.init(args=args)
    node = OdomPublisher()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()
`,
  },
  {
    path: 'launch/sim_bringup.launch.py',
    language: 'python',
    content: `from launch import LaunchDescription
from launch_ros.actions import Node

def generate_launch_description():
    return LaunchDescription([
        Node(
            package='diff_drive_controller',
            executable='diff_drive_node',
            name='diff_drive_node',
            parameters=[{'max_linear_vel': 1.0, 'wheel_base': 0.36}],
            output='screen',
        ),
    ])
`,
  },
  {
    path: 'urdf/amr_robot.urdf.xacro',
    language: 'xml',
    content: `<?xml version="1.0"?>
<robot xmlns:xacro="http://www.ros.org/wiki/xacro" name="amr_robot">
  <xacro:property name="wheel_radius" value="0.08"/>
  <xacro:property name="wheel_separation" value="0.36"/>

  <link name="base_link">
    <inertial>
      <mass value="14.5"/>
      <inertia ixx="0.22" ixy="0" ixz="0" iyy="0.31" iyz="0" izz="0.40"/>
    </inertial>
  </link>

  <link name="laser_link"/>
  <joint name="laser_joint" type="fixed">
    <parent link="base_link"/>
    <child link="laser_link"/>
    <origin xyz="0.18 0.0 0.14" rpy="0 0 0"/>
  </joint>
</robot>
`,
  },
];
