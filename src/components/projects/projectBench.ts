import { simulateDifferentialDrive } from '../../simulators/differentialDrive';
import { forwardMecanum, inverseMecanum } from '../../simulators/mecanumDrive';
import { shortestPath } from '../../simulators/practicalLabs';
import type { EvidenceProject } from '../../data/projectEvidence';

export type Trial = 'baseline' | 'fault';
type Evidence = { nominal: boolean; metric: string; inference: string };
const show = (nominal: boolean, metric: string, inference: string): Evidence => ({ nominal, metric, inference });
const round = (n:number) => n.toFixed(3);

export function runProjectBench(id: EvidenceProject, trial: Trial): Evidence {
  const fault = trial === 'fault';
  switch(id) {
    case 'diff-drive': {
      const drive = simulateDifferentialDrive({left:4,right:fault?2:4,duration:1});
      const pose=drive.pose;
      const pass=Math.abs(pose.heading)<1e-8 && Math.abs(pose.x-0.20)<0.001;
      return show(pass,`x=${round(pose.x)} m, yaw=${round(pose.heading)} rad`,pass?'Straight-line tolerance met.':'Compare wheel order and commands; the wheel velocities differ.');
    }
    case 'mecanum-amr': {
      const wheels=inverseMecanum({vx:0,vy:0.4,omega:0});
      const twist=forwardMecanum({...wheels,fl:fault?-wheels.fl:wheels.fl});
      const pass=Math.abs(twist.vy-0.4)<0.001&&Math.abs(twist.vx)<0.001&&Math.abs(twist.omega)<0.001;
      return show(pass,`vx=${round(twist.vx)}, vy=${round(twist.vy)}, yaw rate=${round(twist.omega)}`,pass?'Strafe reconstructed.':'Inspect front-left wheel polarity.');
    }
    case 'warehouse-amr': {
      const path=shortestPath(['#######',fault?'S..#..G':'S.....G','##???##'],7,13);
      return show(path.length>0,path.length?`${path.length-1} moves`:'No path',path.length?'Only known free cells used.':'Hold. The aisle is blocked and unknown cells are not substitutes.');
    }
    case 'line-follower': {
      const values=fault?[0,0,0,0,0]:[0,0,1,3,0];
      const weight=values.reduce((a,b)=>a+b,0);
      const error=weight?values.reduce((sum,v,i)=>sum+v*(i-2),0)/weight:null;
      return show(error!==null,error===null?'Error unavailable':`Line error ${round(error)}`,error===null?'Hold: no reflectance signal.':'Positive error means the line is right of center in this fixture.');
    }
    case 'slam-navigation': {
      const projectedX=(fault?0.68:1)+0.51;
      const residual=Math.hypot(projectedX-1.5,0.02);
      return show(residual<=0.05,`Residual ${round(residual)} m`,residual<=0.05?'Within landmark tolerance.':'Check synchronization before treating the mismatch as a map update.');
    }
    case 'pick-place': {
      const distance=fault?0.62:0.40;
      const inRange=distance>=Math.abs(0.30-0.25)&&distance<=0.30+0.25;
      return show(inRange,`Target radius ${round(distance)} m`,inRange?'Inside geometric reach only; plan and collision-check separately.':'Outside the reach envelope. Do not plan this target.');
    }
    case 'multi-robot': {
      const slots=[[0,4],[fault?3:4,7]];
      const overlap=slots[0][0]<slots[1][1]&&slots[1][0]<slots[0][1];
      return show(!overlap,overlap?'1 grant; 1 hold':'2 grants',overlap?'Robot B waits. Half-open slots cannot overlap.':'Adjacent slots share an endpoint but do not overlap.');
    }
    case 'fleet-management': {
      const now=2000;
      const reports=[{id:'A',timestamp:fault?900:1950,battery:70,idle:true},{id:'B',timestamp:1960,battery:19,idle:true}];
      const eligible=reports.find(r=>r.idle&&r.battery>=25&&now-r.timestamp<=1000&&r.timestamp<=now);
      return show(!!eligible,eligible?`Eligible: robot ${eligible.id}`:'No eligible robot',eligible?'Fresh, charged and idle.':'Defer dispatch: robot A stale, robot B under battery threshold.');
    }
    case 'industrial-safety': {
      const observation={recent:!fault,guardReportedClosed:true,resetRequired:false};
      const nominal=observation.recent&&observation.guardReportedClosed&&!observation.resetRequired;
      return show(nominal,nominal?'Fresh nominal observation':'Unknown / HOLD',nominal?'Recorded status only, not permission to move.':'Show the fault and retain an operator-review requirement.');
    }
    case 'embedded-bridge': {
      const frame={seq:fault?42:43,rpm:60,ageMs:15};
      const valid=frame.seq>42&&frame.ageMs>=0&&frame.ageMs<=100;
      return show(valid,valid?`${round(frame.rpm*2*Math.PI/60)} rad/s accepted`:'Duplicate sequence discarded',valid?'Verified host conversion of mock telemetry.':'The last good value is not treated as a fresh observation.');
    }
  }
}
