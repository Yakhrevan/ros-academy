import { useState } from 'react';
import { Calculator, Compass, GitBranch, Sliders } from 'lucide-react';
import { solvePlanar2LinkFk, solvePlanar2LinkIk } from '../../math/kinematics';
import { quaternionToRpy, rpyToQuaternion, se3Matrix } from '../../math/transforms';
import { analyzeSecondOrderSystem, kalman1DStep } from '../../math/control';
import './mathEngine.css';

type MathTab = 'kinematics' | 'transforms' | 'estimation';

const DEG = Math.PI / 180;

export default function MathematicsEngineView() {
  const [tab, setTab] = useState<MathTab>('kinematics');

  // Kinematics state
  const [l1, setL1] = useState(0.8);
  const [l2, setL2] = useState(0.6);
  const [theta1Deg, setTheta1Deg] = useState(35);
  const [theta2Deg, setTheta2Deg] = useState(45);
  const [ikX, setIkX] = useState(0.9);
  const [ikY, setIkY] = useState(0.5);
  const [elbowUp, setElbowUp] = useState(false);

  // Transforms state
  const [rollDeg, setRollDeg] = useState(15);
  const [pitchDeg, setPitchDeg] = useState(-10);
  const [yawDeg, setYawDeg] = useState(45);
  const [tx, setTx] = useState(1.2);
  const [ty, setTy] = useState(-0.4);
  const [tz, setTz] = useState(0.5);

  // Estimation & Control state
  const [priorMean, setPriorMean] = useState(1.0);
  const [priorVar, setPriorVar] = useState(0.25);
  const [procQ, setProcQ] = useState(0.05);
  const [measZ, setMeasZ] = useState(1.55);
  const [measR, setMeasR] = useState(0.1);
  const [massKg, setMassKg] = useState(2.0);
  const [damping, setDamping] = useState(4.0);
  const [stiffness, setStiffness] = useState(18.0);

  const fk = solvePlanar2LinkFk(l1, l2, theta1Deg * DEG, theta2Deg * DEG);
  const ikPreview = solvePlanar2LinkIk(l1, l2, ikX, ikY, elbowUp);

  const q = rpyToQuaternion(rollDeg * DEG, pitchDeg * DEG, yawDeg * DEG);
  const recoveredRpy = quaternionToRpy(q);
  const se3 = se3Matrix({ x: tx, y: ty, z: tz }, rollDeg * DEG, pitchDeg * DEG, yawDeg * DEG);

  const kf = kalman1DStep(priorMean, priorVar, 0.5, procQ, measZ, measR);
  const sys2 = analyzeSecondOrderSystem(massKg, damping, stiffness);

  // SVG scale for 2-link arm
  const svgScale = 82;
  const cx = 140;
  const cy = 140;
  const p1x = cx + fk.elbow.x * svgScale;
  const p1y = cy - fk.elbow.y * svgScale;
  const p2x = cx + fk.endEffector.x * svgScale;
  const p2y = cy - fk.endEffector.y * svgScale;

  return (
    <section className="math-lab" aria-label="Robotics Mathematics Engine">
      <div className="page-heading">
        <span className="eyebrow">M13 · ROBOTICS MATHEMATICS ENGINE · DETERMINISTIC SOLVERS</span>
        <h1>Mathematics &amp; Kinematics Laboratory</h1>
        <p>
          Inspect exact derivations, homogeneous transforms, analytical inverse kinematics, Jacobians, and state estimation equations with live numerical verification.
        </p>
      </div>

      <div className="math-tabs" role="tablist" aria-label="Mathematics modules">
        <button
          role="tab"
          aria-selected={tab === 'kinematics'}
          className={tab === 'kinematics' ? 'button-primary' : 'button-secondary'}
          onClick={() => setTab('kinematics')}
        >
          <GitBranch size={15} /> Kinematics &amp; Jacobian
        </button>
        <button
          role="tab"
          aria-selected={tab === 'transforms'}
          className={tab === 'transforms' ? 'button-primary' : 'button-secondary'}
          onClick={() => setTab('transforms')}
        >
          <Compass size={15} /> SE(3) &amp; Quaternions
        </button>
        <button
          role="tab"
          aria-selected={tab === 'estimation'}
          className={tab === 'estimation' ? 'button-primary' : 'button-secondary'}
          onClick={() => setTab('estimation')}
        >
          <Sliders size={15} /> Kalman &amp; 2nd-Order Control
        </button>
      </div>

      {tab === 'kinematics' && (
        <div className="math-grid">
          <article className="panel">
            <h2>2-Link Planar RR Manipulator</h2>
            <p className="math-formula">
              x = L₁ cos(θ₁) + L₂ cos(θ₁ + θ₂), &nbsp; y = L₁ sin(θ₁) + L₂ sin(θ₁ + θ₂)
            </p>
            <div className="math-controls">
              <label>
                <span>L₁ (m): <b>{l1.toFixed(2)}</b></span>
                <input type="range" min="0.3" max="1.2" step="0.05" value={l1} onChange={(e) => setL1(Number(e.target.value))} />
              </label>
              <label>
                <span>L₂ (m): <b>{l2.toFixed(2)}</b></span>
                <input type="range" min="0.3" max="1.2" step="0.05" value={l2} onChange={(e) => setL2(Number(e.target.value))} />
              </label>
              <label>
                <span>θ₁ (deg): <b>{theta1Deg}°</b></span>
                <input type="range" min="-180" max="180" step="1" value={theta1Deg} onChange={(e) => setTheta1Deg(Number(e.target.value))} />
              </label>
              <label>
                <span>θ₂ (deg): <b>{theta2Deg}°</b></span>
                <input type="range" min="-165" max="165" step="1" value={theta2Deg} onChange={(e) => setTheta2Deg(Number(e.target.value))} />
              </label>
            </div>

            <div className="math-ik-box">
              <h3>Analytical Inverse Kinematics</h3>
              <div className="math-ik-inputs">
                <label>
                  <span>Target X (m)</span>
                  <input type="number" step="0.05" value={ikX} onChange={(e) => setIkX(Number(e.target.value))} />
                </label>
                <label>
                  <span>Target Y (m)</span>
                  <input type="number" step="0.05" value={ikY} onChange={(e) => setIkY(Number(e.target.value))} />
                </label>
                <label className="math-checkbox">
                  <input type="checkbox" checked={elbowUp} onChange={(e) => setElbowUp(e.target.checked)} />
                  <span>Elbow-up branch</span>
                </label>
              </div>
              {ikPreview.reachable ? (
                <button
                  className="button-secondary"
                  onClick={() => {
                    setTheta1Deg(Math.round(ikPreview.theta1 / DEG));
                    setTheta2Deg(Math.round(ikPreview.theta2 / DEG));
                  }}
                >
                  <Calculator size={14} /> Apply IK ({(ikPreview.theta1 / DEG).toFixed(1)}°, {(ikPreview.theta2 / DEG).toFixed(1)}°)
                </button>
              ) : (
                <p className="math-warn">{ikPreview.reason}</p>
              )}
            </div>
          </article>

          <article className="panel">
            <h2>Workspace &amp; Jacobian Singularity</h2>
            <svg className="math-arm-svg" viewBox="0 0 280 280" role="img" aria-label="2-link planar arm diagram">
              <circle cx={cx} cy={cy} r={(l1 + l2) * svgScale} className="arm-reach" />
              <line x1="20" y1={cy} x2="260" y2={cy} className="arm-axis" />
              <line x1={cx} y1="20" x2={cx} y2="260" className="arm-axis" />
              <line x1={cx} y1={cy} x2={p1x} y2={p1y} className="arm-link-1" />
              <line x1={p1x} y1={p1y} x2={p2x} y2={p2y} className="arm-link-2" />
              <circle cx={cx} cy={cy} r="5" className="arm-joint" />
              <circle cx={p1x} cy={p1y} r="5" className="arm-joint" />
              <circle cx={p2x} cy={p2y} r="6" className="arm-ee" />
            </svg>
            <div className="math-readout">
              <div><span>End Effector (x, y)</span><b>({fk.endEffector.x.toFixed(3)} m, {fk.endEffector.y.toFixed(3)} m)</b></div>
              <div><span>det(J) / Manipulability</span><b>{fk.determinant.toFixed(4)} {fk.manipulability < 0.05 ? '⚠ Near singularity' : '· Well-conditioned'}</b></div>
            </div>
            <pre className="math-matrix">
              {`J(θ) = [ ${fk.jacobian[0][0].toFixed(3)}   ${fk.jacobian[0][1].toFixed(3)} ]\n       [ ${fk.jacobian[1][0].toFixed(3)}   ${fk.jacobian[1][1].toFixed(3)} ]`}
            </pre>
          </article>
        </div>
      )}

      {tab === 'transforms' && (
        <div className="math-grid">
          <article className="panel">
            <h2>ZYX Euler Angles &amp; Translation</h2>
            <p className="math-formula">T = [ R(ψ, θ, φ)  p ;  0  1 ] ∈ SE(3)</p>
            <div className="math-controls">
              <label><span>Roll φ (deg): <b>{rollDeg}°</b></span><input type="range" min="-180" max="180" value={rollDeg} onChange={(e) => setRollDeg(Number(e.target.value))} /></label>
              <label><span>Pitch θ (deg): <b>{pitchDeg}°</b></span><input type="range" min="-89" max="89" value={pitchDeg} onChange={(e) => setPitchDeg(Number(e.target.value))} /></label>
              <label><span>Yaw ψ (deg): <b>{yawDeg}°</b></span><input type="range" min="-180" max="180" value={yawDeg} onChange={(e) => setYawDeg(Number(e.target.value))} /></label>
              <label><span>Translation X (m): <b>{tx.toFixed(2)}</b></span><input type="range" min="-3" max="3" step="0.1" value={tx} onChange={(e) => setTx(Number(e.target.value))} /></label>
              <label><span>Translation Y (m): <b>{ty.toFixed(2)}</b></span><input type="range" min="-3" max="3" step="0.1" value={ty} onChange={(e) => setTy(Number(e.target.value))} /></label>
              <label><span>Translation Z (m): <b>{tz.toFixed(2)}</b></span><input type="range" min="-3" max="3" step="0.1" value={tz} onChange={(e) => setTz(Number(e.target.value))} /></label>
            </div>
          </article>

          <article className="panel">
            <h2>Unit Quaternion &amp; Homogeneous Matrix</h2>
            <div className="math-readout">
              <div><span>Quaternion (w, x, y, z)</span><b>({q.w.toFixed(4)}, {q.x.toFixed(4)}, {q.y.toFixed(4)}, {q.z.toFixed(4)})</b></div>
              <div><span>Round-trip RPY (deg)</span><b>({(recoveredRpy.roll / DEG).toFixed(1)}°, {(recoveredRpy.pitch / DEG).toFixed(1)}°, {(recoveredRpy.yaw / DEG).toFixed(1)}°)</b></div>
            </div>
            <pre className="math-matrix">
              {se3.map((row) => `[ ${row.map((v) => v.toFixed(3).padStart(7, ' ')).join('  ')} ]`).join('\n')}
            </pre>
          </article>
        </div>
      )}

      {tab === 'estimation' && (
        <div className="math-grid">
          <article className="panel">
            <h2>1D Kalman Filter Predict + Update</h2>
            <p className="math-formula">K = P⁻ / (P⁻ + R), &nbsp; x̂ = x̂⁻ + K(z − x̂⁻), &nbsp; P = (1 − K)P⁻</p>
            <div className="math-controls">
              <label><span>Prior Mean x₀: <b>{priorMean.toFixed(2)} m</b></span><input type="range" min="-2" max="5" step="0.1" value={priorMean} onChange={(e) => setPriorMean(Number(e.target.value))} /></label>
              <label><span>Prior Variance P₀: <b>{priorVar.toFixed(2)}</b></span><input type="range" min="0.02" max="2" step="0.02" value={priorVar} onChange={(e) => setPriorVar(Number(e.target.value))} /></label>
              <label><span>Process Noise Q: <b>{procQ.toFixed(2)}</b></span><input type="range" min="0.01" max="1" step="0.01" value={procQ} onChange={(e) => setProcQ(Number(e.target.value))} /></label>
              <label><span>Measurement z: <b>{measZ.toFixed(2)} m</b></span><input type="range" min="-2" max="5" step="0.05" value={measZ} onChange={(e) => setMeasZ(Number(e.target.value))} /></label>
              <label><span>Measurement Noise R: <b>{measR.toFixed(2)}</b></span><input type="range" min="0.01" max="2" step="0.01" value={measR} onChange={(e) => setMeasR(Number(e.target.value))} /></label>
            </div>
            <div className="math-readout">
              <div><span>Kalman Gain K</span><b>{kf.kalmanGain.toFixed(4)}</b></div>
              <div><span>Posterior Mean x̂</span><b>{kf.posteriorMean.toFixed(4)} m</b></div>
              <div><span>Posterior Variance P</span><b>{kf.posteriorVariance.toFixed(4)}</b></div>
            </div>
          </article>

          <article className="panel">
            <h2>2nd-Order Mechanical System</h2>
            <p className="math-formula">m ẍ + c ẋ + k x = k u, &nbsp; ζ = c / (2√(mk)), &nbsp; ωₙ = √(k/m)</p>
            <div className="math-controls">
              <label><span>Mass m (kg): <b>{massKg.toFixed(1)}</b></span><input type="range" min="0.5" max="10" step="0.5" value={massKg} onChange={(e) => setMassKg(Number(e.target.value))} /></label>
              <label><span>Damping c (N·s/m): <b>{damping.toFixed(1)}</b></span><input type="range" min="0.5" max="20" step="0.5" value={damping} onChange={(e) => setDamping(Number(e.target.value))} /></label>
              <label><span>Stiffness k (N/m): <b>{stiffness.toFixed(1)}</b></span><input type="range" min="2" max="50" step="1" value={stiffness} onChange={(e) => setStiffness(Number(e.target.value))} /></label>
            </div>
            <div className="math-readout">
              <div><span>Regime</span><b>{sys2.regime}</b></div>
              <div><span>Damping Ratio ζ</span><b>{sys2.dampingRatio.toFixed(4)}</b></div>
              <div><span>Natural Frequency ωₙ</span><b>{sys2.naturalFreqRadPerSec.toFixed(3)} rad/s</b></div>
              <div><span>Percent Overshoot</span><b>{sys2.percentOvershoot.toFixed(2)}%</b></div>
              <div><span>2% Settling Time</span><b>{Number.isFinite(sys2.settlingTime2PctSec) ? `${sys2.settlingTime2PctSec.toFixed(2)} s` : '∞'}</b></div>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
