import {
  Activity,
  ArrowDown,
  ArrowRight,
  Bot,
  ChevronRight,
  Layers3,
  Network,
  Play,
  Radio,
  RotateCcw,
} from 'lucide-react';

interface RosVisualizerViewProps {
  messageCount: number;
  setMessageCount: (updater: (prev: number) => number) => void;
  resetMessages: () => void;
  showDds: boolean;
  toggleDds: () => void;
  onSimulateFirstMessage: () => boolean;
  notify: (message: string) => void;
}

export default function RosVisualizerView({
  messageCount,
  setMessageCount,
  resetMessages,
  showDds,
  toggleDds,
  onSimulateFirstMessage,
  notify,
}: RosVisualizerViewProps) {
  return (
    <section>
      <div className="page-heading">
        <span className="eyebrow">INTERACTIVE VISUALIZATION</span>
        <h1>
          ROS 2 <span className="gradient-text">Communication Lab</span>
        </h1>
        <p>Step through the path from a publisher node to a subscriber callback.</p>
      </div>
      <div className="panel graph-panel">
        <div className="panel-heading">
          <span className="step-number">01</span>
          <div>
            <h2>Message flow explorer</h2>
            <p>Illustrative event flow · not a live ROS runtime</p>
          </div>
        </div>
        <div className="big-graph">
          <div className="graph-node publisher">
            <Radio />
            <b>Sensor node</b>
            <small>Publisher</small>
            <code>publish(msg)</code>
          </div>
          <div className="graph-link">
            <span>typed message</span>
            <ArrowRight />
            <i className={messageCount % 2 ? 'pulse' : ''} />
          </div>
          <div className="graph-node topic-node">
            <Network />
            <b>/temperature</b>
            <small>std_msgs/msg/Float32</small>
            <code>Topic</code>
          </div>
          <div className="graph-link">
            <span>delivery if compatible</span>
            <ArrowRight />
            <i className={messageCount % 2 ? 'pulse' : ''} />
          </div>
          <div className="graph-node subscriber">
            <Activity />
            <b>Display node</b>
            <small>Subscription</small>
            <code>callback(msg)</code>
          </div>
        </div>
        <div className="graph-controls">
          <button
            className="button-primary"
            onClick={() => {
              setMessageCount((v) => v + 1);
              if (!onSimulateFirstMessage()) {
                notify('Message event simulated');
              }
            }}
          >
            <Play size={15} /> Publish message
          </button>
          <button className="button-secondary" onClick={resetMessages}>
            <RotateCcw size={15} /> Reset
          </button>
          <span className="event-count">
            Messages simulated: <b>{messageCount}</b>
          </span>
        </div>
        <div className="event-log">
          <div className="log-header">
            EVENT TRACE <span>latest event first</span>
          </div>
          {messageCount === 0 ? (
            <p className="muted">Press “Publish message” to step through a message event.</p>
          ) : (
            <>
              {[...Array(Math.min(messageCount, 4))].map((_, i) => (
                <div className="log-line" key={messageCount - i}>
                  <span className="log-time">T+{(messageCount - i) * 10} ms</span>
                  <span className="log-ok">●</span> Publisher sends message #{messageCount - i} → topic → subscriber callback scheduled
                </div>
              ))}
            </>
          )}
        </div>
      </div>
      <div className="concept-grid">
        <article className="panel">
          <span className="concept-icon green">
            <Bot />
          </span>
          <h3>Node</h3>
          <p>
            A process-level ROS computation unit that creates publishers, subscriptions, services and actions.
          </p>
        </article>
        <article className="panel">
          <span className="concept-icon purple">
            <Network />
          </span>
          <h3>Topic</h3>
          <p>
            A named, typed publish/subscribe channel. The topic itself does not execute application code.
          </p>
        </article>
        <article className="panel">
          <span className="concept-icon blue">
            <Layers3 />
          </span>
          <h3>Message</h3>
          <p>A typed data structure, such as Float32, LaserScan, Image or Odometry.</p>
        </article>
      </div>
      <article className="panel dds-panel">
        <div className="panel-heading">
          <span className="step-number purple">02</span>
          <div>
            <h2>What happens underneath?</h2>
            <p>Expand the conceptual ROS 2 communication stack.</p>
          </div>
        </div>
        <button className="button-secondary" onClick={toggleDds}>
          {showDds ? 'Hide internals' : 'Inspect middleware layers'} <ChevronRight size={15} />
        </button>
        {showDds && (
          <div className="layer-stack">
            {[
              ['Application node', 'Your publisher/subscriber logic'],
              ['rclpy / rclcpp', 'Language-specific client library'],
              ['rcl', 'Common client library'],
              ['RMW', 'Middleware abstraction'],
              ['DDS implementation', 'Discovery, endpoints and transport'],
              ['Network / shared memory', 'Data path depends on configuration'],
            ].map(([a, b], i) => (
              <div className="layer-row" key={a}>
                <span>{i + 1}</span>
                <div>
                  <b>{a}</b>
                  <small>{b}</small>
                </div>
                {i < 5 && <ArrowDown size={15} />}
              </div>
            ))}
          </div>
        )}
      </article>
    </section>
  );
}
