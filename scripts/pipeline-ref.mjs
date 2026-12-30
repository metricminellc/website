// Which branch of the pipeline repository the checks compare with (W-21):
// staging for what goes into this repository's staging, main for what goes
// into main. gates.yml sets PIPELINE_REF; a local run without it compares
// with main. Any other value stops the check, so a typo never compares with
// the wrong branch in silence.
export const PIPELINE_REF = process.env.PIPELINE_REF || 'main';
if (!['main', 'staging'].includes(PIPELINE_REF)) {
  throw new Error(`PIPELINE_REF is "${PIPELINE_REF}": main or staging only`);
}
