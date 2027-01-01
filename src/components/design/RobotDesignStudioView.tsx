import { useState } from 'react';
import { CheckCircle2, Copy, Download, Layers, Plus, RotateCcw, ShieldAlert } from 'lucide-react';
import {
  computeLinkInertia,
  DEFAULT_AMR_ROBOT,
  generateUrdfXml,
  validateRobotDescription,
  type RobotDescription,
  type UrdfLink,
} from '../../features/design/urdfBuilder';
import './robotDesign.css';

export default function RobotDesignStudioView() {
  const [robot, setRobot] = useState<RobotDescription>(DEFAULT_AMR_ROBOT);
  const [copied, setCopied] = useState(false);

  const validation = validateRobotDescription(robot);
  const urdfXml = generateUrdfXml(robot);

  const updateLinkMass = (name: string, massKg: number) => {
    setRobot((prev) => ({
      ...prev,
      links: prev.links.map((l) => (l.name === name ? { ...l, massKg } : l)),
    }));
  };

  const handleAddSensorLink = () => {
    const idx = robot.links.length + 1;
    const linkName = `camera_link_${idx}`;
    const newLink: UrdfLink = {
      name: linkName,
      shape: 'box',
      size: [0.04, 0.09, 0.03],
      massKg: 0.18,
      colorHex: '#10b981',
    };
    setRobot((prev) => ({
      ...prev,
      links: [...prev.links, newLink],
      joints: [
        ...prev.joints,
        {
          name: `${linkName}_joint`,
          type: 'fixed',
          parent: 'base_link',
          child: linkName,
          originXyz: [0.24, 0, 0.08],
          originRpy: [0, 0, 0],
          axis: [0, 0, 1],
        },
      ],
      sensors: [
        ...prev.sensors,
        { name: `rgbd_${idx}`, kind: 'rgbd-camera', parentLink: linkName, topic: '/camera/depth', updateRateHz: 30 },
      ],
    }));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(urdfXml);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([urdfXml], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${robot.name}.urdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="design-shell" aria-label="Robot Design Studio">
      <div className="page-heading">
        <span className="eyebrow">M18 · ROBOT DESIGN STUDIO · URDF &amp; TF2 VALIDATION</span>
        <h1>Graphical URDF &amp; Robot Description Studio</h1>
        <p>
          Configure rigid links, solid-body inertia tensors, joint limits, and virtual sensors with live TF tree validation and URDF export.
        </p>
      </div>

      <div className="design-toolbar">
        <span className="design-status" data-valid={validation.valid}>
          {validation.valid ? <CheckCircle2 size={14} /> : <ShieldAlert size={14} />}
          {validation.valid
            ? `TF Tree Valid (${validation.reachableLinks.length} links connected)`
            : `${validation.errors.length} TF/URDF error(s)`}
        </span>
        <div className="design-actions">
          <button type="button" className="button-secondary" onClick={handleAddSensorLink}>
            <Plus size={14} /> Add RGB-D Camera Link
          </button>
          <button type="button" className="button-secondary" onClick={handleCopy}>
            <Copy size={14} /> {copied ? 'Copied URDF' : 'Copy URDF'}
          </button>
          <button type="button" className="button-primary" onClick={handleDownload}>
            <Download size={14} /> Export .urdf
          </button>
          <button type="button" className="button-secondary" onClick={() => setRobot(DEFAULT_AMR_ROBOT)}>
            <RotateCcw size={14} /> Reset
          </button>
        </div>
      </div>

      {!validation.valid && (
        <div className="panel design-errors">
          {validation.errors.map((err) => (
            <p key={err}>{err}</p>
          ))}
        </div>
      )}

      <div className="design-grid">
        <article className="panel">
          <div className="panel-heading">
            <span className="step-number">01</span>
            <div>
              <h2>Links &amp; Inertia Tensors</h2>
              <p>Mass (kg) updates principal moments Ixx, Iyy, Izz automatically</p>
            </div>
          </div>
          <div className="design-links">
            {robot.links.map((link) => {
              const inertia = computeLinkInertia(link);
              return (
                <div className="design-link-card" key={link.name}>
                  <div className="design-link-head">
                    <strong><Layers size={13} /> {link.name}</strong>
                    <span>{link.shape}</span>
                  </div>
                  <label>
                    <span>Mass (kg)</span>
                    <input
                      type="number"
                      step="0.1"
                      min="0.05"
                      value={link.massKg}
                      onChange={(e) => updateLinkMass(link.name, Number(e.target.value))}
                    />
                  </label>
                  <small className="design-inertia">
                    Ixx={inertia.ixx.toFixed(4)} · Iyy={inertia.iyy.toFixed(4)} · Izz={inertia.izz.toFixed(4)} kg·m²
                  </small>
                </div>
              );
            })}
          </div>
        </article>

        <article className="panel">
          <div className="panel-heading">
            <span className="step-number purple">02</span>
            <div>
              <h2>Generated URDF XML</h2>
              <p>Compatible with check_urdf, RViz2, Gazebo, and MoveIt 2</p>
            </div>
          </div>
          <pre className="design-xml">
            <code>{urdfXml}</code>
          </pre>
        </article>
      </div>
    </section>
  );
}
