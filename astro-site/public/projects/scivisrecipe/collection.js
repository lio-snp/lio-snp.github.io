// The opening collection dates from December 2026. References point to paper pages, never hosted copies.
const citations={
 crossing:['Gupta et al. · Social GAN, Fig. 1','https://arxiv.org/pdf/1803.10892v1#page=1'],
 loss:['Le Guen & Thome · DILATE, Fig. 1','https://arxiv.org/pdf/1909.09020v1#page=2'],
 gains:['Hu et al. · Squeeze-and-Excitation, Fig. 1','https://arxiv.org/pdf/1709.01507v1#page=2'],
 mesh:['Nakkiran et al. · Deep Double Descent, Fig. 10','https://arxiv.org/pdf/1912.02292v1#page=8'],
 facade:['Zhou et al. · Class activation maps, Fig. 4','https://arxiv.org/pdf/1512.04150v1#page=4'],
 rim:['Lee et al. · Fig. 1','https://arxiv.org/pdf/2603.19158v1#page=1'],
 raft:['Teed & Deng · RAFT, Fig. 2','https://arxiv.org/pdf/2003.12039v3#page=6'],
 track:['Harley et al. · Fig. 4','https://arxiv.org/pdf/2204.04153v2#page=14'],
 rec:['Geirhos et al. · Fig. 12','https://arxiv.org/pdf/1811.12231v3#page=21'],
 photo:['Rachel Michetti · CC0 photograph','https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.coffee'],
 sweep:['Rafailov et al. · Fig. 3','https://arxiv.org/pdf/2305.18290v1#page=8']
};
const roleNames=['Motivation','Architecture','Results','Signal analysis'];
const logicNames=['Keep an identity','Change the scale','Compare values','Expose a failure'];
// role, reasoning, study day, label, reader question, operation, scope, related IDs, variants, citation
const catalog=[
 ['relief',0,1,12,'A rim in relief','Why do equal shifts look so different?','Follow the same patch from a photograph into a surface. Height measures the mean absolute change in RGB channel values. Both paths start at zero and move eight pixels.','The photo and field share a measured location. The landscape depicts sensitivity to translation. It does not measure depth.',['photo','analysis','ideal'],null,'rim'],
 ['raft',1,0,29,'One fixed query','Which side of the match changes scale?','A synthetic sail moves five feature steps right and one up. For a fixed query, each point in the target contributes to an average. Larger blocks preserve the original source address.','Compare the grid reconstruction with the numeric view. Pooling both images would invalidate this explanation. The scores use analytic descriptors, independent of the illustrated pixels.',['pool','crop'],['Partitions','Score field'],'raft'],
 ['epochs',2,2,29,'A ranking reversal','Who wins after the checkpoint is frozen?','Select the earliest maximum on validation, then read the test value there. Current leads retrospectively at 81%. After freezing the checkpoints, Buffered leads at 78%.','The paired score scale adds a comparison across networks. Removing just the links leaves both rankings readable. These are constructed runs.',['recognition','sweep'],['Paired spans','Without spans']],
 ['signal',3,3,29,'A delayed recovery','Did the tracker recover at the first return?','In the synthetic recordings, P is too low in Vessel and too high in Fan at frame 16. By frame 24 it is close to both targets. The rings are the only verified frequencies.','A shared instant comes from the tracking study. The distance mark comes from the resonance study. The six panels already existed before search. The control removes the offset line, its white backing and key.',['tracking','resonance'],['With offsets','Without offsets']],
 ['crossing',0,0,24,'A shared instant','Do crossing paths mean the two lights meet?','At two seconds the orange light reaches the intersection in all three drawings. The blue one arrives late, on time or early. Only the middle pair meets.','Keep the paths identical and mark both positions at the same time. Tracing the whole path hides the timing difference.',['tracking','signal'],null,'crossing'],
 ['products',1,0,29,'Multiplication in place','Which site produces 7.5?','Follow the 5 at P in the first map and at R in the second. Both maps have mean 2, so the shared gain stays at 1.5. Switch to the row of products and try to find the same site halfway through the calculation.','Keep each multiplication where its input lives. Position carries identity through the equation. If an operation mixes neighbors, show which sites contribute.',['gains','raft'],['In place','In a row']],
 ['mesh',2,3,28,'The hidden reversal','When does a better fit predict worse?','Follow the fine mesh from iteration 16 to 64. Fitting error falls from 2.16 to 0.96 mg/L while held-out error climbs from 2.50 to 4.50. By 1024 the held-out error has fallen to 1.40.','Switch to the linear axis to see how little space the early reversal gets. A log axis gives equal room to each doubling. Use a linear axis to compare equal increments.',['epochs','loss'],['Log scale','Linear scale'],'mesh'],
 ['facade',3,2,28,'A shared roofline','Where do two class maps agree?','The yellow cells mark positions where both responses clear the threshold. Six cells near the dome qualify at 0.4. None remain at 0.6. Switch to row profiles to see how the responses diverge farther down the building.','Register both fields to the same image to see local agreement. A row average preserves height but discards left and right. These constructed responses cannot establish what drives a trained model.',['activation','pressure'],['Overlap','Row profiles'],'facade'],
 ['loss',0,3,29,'Three equal errors','How can three different errors get the same score?','The first thermometer lags by two minutes. The second flattens the peak. The third reads about 4.61 °C high throughout. Each has a mean squared error of 21.28 °C² over the same 25 samples.','Repeat the reference curve on identical axes. Compare where the gap opens and where it closes before reducing each trace to a score.',['mesh','epochs'],null,'loss'],
 ['gains',1,0,25,'Three tracks, one control','Can track B change the volume of A?','Trace A along its direct path to the multiplier. The other branch reduces each track to its mean square. All three summaries help set the gain of A, while its waveform still comes from A alone.','Separate the path that carries samples from the path that sets their gain. If the operation mixes waveforms, the direct paths would give the wrong impression.',['products','peaks'],null,'gains'],
 ['scope',0,0,15,'Missing viewpoints','Which parts of the telescope are unseen?','Keep one synthetic brass telescope fixed while moving the camera. The sampled views and the renderings refer to the same coordinates.','The gaps are a consequence of camera placement. They give no measure of reconstruction quality.',['raft','tracking']],
 ['crop',1,1,15,'What survives a crop?','How much of the input reaches the output?','Carry the dimensions through each resolution change. Stack height and split width separate the retained area from the concatenated features.','This constructed network maps a 444-pixel square to three scores at each of 260 × 260 positions. The crop inside the network has a different role from the input margin.',['causal','pool']],
 ['sweep',2,3,29,'Markers at a crossing','When does a point hide the comparison?','At a narrow crossing, the ends of the intervals already identify sampled positions. Compare both treatments at the same size. Only the center dots and matching legend glyphs change.','An author preference for restrained markers prompted this check. The constructed sweep uses illustrative intervals. Their coverage has no statistical interpretation.',['epochs','shifts'],['Caps only','Center dots'],'sweep'],
 ['tracking',3,0,29,'One instant, three paths','Which track is outside at frame 12?','Separate the estimates on matching particle fields and label the same time with a diamond. Every path leaves the upper edge in the second row. Only S is outside at the marked instant.','An excursion at some time is a different claim from a miss at a fixed time. The particle images are synthetic.',['signal','period'],['Time marked','Control'],'track'],
 ['ideal',0,0,12,'An ideal edge','What if the rim were perfectly straight?','Replace the textured edge with an ideal stripe. Horizontal translation preserves exactly the same rows. A downward shift changes the sampled region.','The exact invariance belongs to this mathematical construction. A photographed cup has curvature and texture.',['photo','relief','analysis'],null,'rim'],
 ['pool',1,1,29,'Pooling a transect','What stays fixed as sites merge?','Match eight reference spectra against sixteen stations. Average consecutive columns while keeping the original reference rows and the full survey extent.','The analogy with optical flow holds for fixed references and disjoint groups. When both sides merge, show both partitions.',['raft','period'],null,'raft'],
 ['recognition',2,2,29,'Unequal denominators','Can more correct choices mean a smaller share?','Keep the category in the same row across levels, changes and eligible counts. The Moon example moves from 15 of 100 to 52 of 400. Its share falls two points.','The categories are constructed. If support is fixed and only direction matters, a third set of numbers adds little.',['epochs','resonance'],['Local changes','Without changes'],'rec'],
 ['activation',3,2,29,'Sharp versus broad','Does the tallest peak imply the highest average?','Align the synthetic input with both filter responses. The taller spike is narrow. A lower, broader response has the larger mean across 22 positions.','The guides trace input triplets to response peaks. The stored removal is an inspection aid. It has no independent transfer result.',['peaks','signal'],['With guides','Without guides']],
 ['photo',0,2,12,'Two eight-pixel shifts','Where does an image match break?','Locate the white rim before inspecting the changed pixels. The two shifts use one reference, one patch size and two perpendicular directions.','The photograph is by Rachel Michetti, courtesy of Pikolo Espresso Bar, released under CC0. The change in RGB describes this particular patch.',['relief','ideal','analysis'],null,'photo'],
 ['causal',1,3,16,'A missing neighbor','Can a wide filter miss the nearest input?','Trace the accessible inputs through three dilated filters. Spacings two, four and six reach only even positions at the final output. Crosses identify skipped inputs.','A path records possible dependence. It does not establish a measured contribution or a causal effect.',['crop','peaks']],
 ['shifts',2,3,29,'One missed shift','Where does the run break?','The revised schedule dips to 89% at shift 11 between 95% and 96%. The brackets and points already identify both qualifying runs. Compare them with a step outline.','In this synthetic task both model readers comparing the three variants preferred the removal. Preserving adjacency matters more than imposing a line on every sequence.',['sweep','epochs'],['Step outline','Points only']],
 ['period',3,0,15,'One sample, three folds','Which readings accompany sample 52?','Follow the same sample through three foldings of a synthetic trace. One stable marker keeps the time index visible despite the change of coordinates.','Folding suggests candidate neighbors. Proximity after rearranging the signal does not show a learned dependency.',['signal','tracking']],
 ['analysis',0,1,12,'Two slices of a field','Which direction changes the cost fastest?','Compare sections through the measured translation field. An aligned coordinate plot lets the reader verify both directions from the same origin.','This companion to the opening scene assumes that the reader already knows where the patch came from.',['relief','photo','ideal'],null,'photo'],
 ['peaks',1,1,29,'Windows to activations','Which input windows supply the maxima?','Route two spans of a synthetic signal to their filter outputs. Each filter takes the positive part of a dot product. The weighted sum reaches 6.2 against a threshold of 4.','The links identify the selected windows in this constructed calculation. A change of stride or padding changes the correspondence.',['activation','causal']],
 ['pressure',2,2,28,'Pressure on a plate','Do both pressures trigger the alarm?','Hold the support and color scale fixed across two load patterns. Peaks reach 94.8 and 69.0 kPa. The alarm depends on the mean over the plate outside the holes.','This plate is synthetic. Judging the alarm by the darkest pixel substitutes an extreme value for an area average.',['activation','analysis']],
 ['resonance',3,2,29,'Resonance after release','Does a released resonator always shift upward?','Compare the two readings within a specimen. Each span begins at zero. D and J fall slightly, B stays level and C rises by just one kilohertz.','These ten constructed pairs are independent. In the acoustic study, a short line carries the signed change. The numeric columns stay behind.',['signal','recognition'],['Signed readout','Absolute values']]
].map(([id,role,logic,day,name,title,reading,limit,related,versions,ref])=>({id,role,logic,date:`2026-12-${day}`,name,title,reading,limit,related,versions,ref}));
const item=id=>catalog.find(c=>c.id===id);
const labs={
 relief:{tab:'Fig. 1 · Motivation',note:'Real photograph by Rachel Michetti (CC0). The field is computed from the original pixels. This animation reinterprets the project study.',refs:['photo','ideal','analysis'],links:['Photo crop','Ideal edge','Field slices'],steps:[
 'A patch on the white rim moves eight pixels in two directions. One move follows the edge. The other crosses it. Why does the second change so much more?',
 'Separate the scene into the photograph, a 41 × 41 pixel window and a field of possible matching costs. Each serves a different reading task.',
 'Borrow the idea of connecting a physical object to a landscape. A single origin keeps the two moves comparable. Each surface sample uses the very same window.',
 'Bring the two paths onto the surface. The mean absolute RGB difference is 6.65 along the rim and 60.44 across it. The photo explains why the costs differ.'
 ]},
 raft:{tab:'Architecture',note:'Method reconstruction informed by RAFT, Fig. 2. The boat and matching scores are synthetic. No trained model was used.',refs:['pool','crop'],links:['Fixed references','Crop alignment'],steps:[
 'Choose one site on the sail in the first frame. Match it against every location in the second frame. A small fan shows a few of those pairings.',
 'Separate the source, the target and one 16 × 24 score map. The source position stays fixed throughout. The target occupies both axes of the map.',
 'Open the outlined block. These sixteen scores contribute to one value. The mean uses the unrounded values, while each cell here shows two decimals.',
 'Keep the query fixed while target cells merge. The outlined region shrinks from sixteen cells to four to one. The same operation works for fixed spectra and grouped stations.'
 ]},
 epochs:{tab:'Results',note:'Constructed event retrieval study. Curves here connect sampled epochs for the replay. The archived figure shows the sampled points.',refs:['recognition','sweep'],links:['Paired values','Marker scale'],steps:[
 'Three networks reach different peaks. Looking back at the test set makes Current look best. What would have happened under a fixed selection rule?',
 'Freeze each network at its earliest validation maximum. Buffered ties at epochs 26 and 32, so epoch 26 supplies its test value. The other two freeze independently.',
 'Move each pair of test values to a common, expanded scale. This comparison borrows the shared span from a recognition study with changing denominators.',
 'Connect each frozen result to its retrospective maximum. The leader changes from Current at 81% to Buffered at 78%. Try removing the segments in the study.'
 ]},
 signal:{tab:'Signal analysis',note:'Constructed acoustic data. This replay isolates system P. The complete study preserves all three systems and both recordings.',refs:['tracking','resonance'],links:['Shared instant','Signed distance'],steps:[
 'A tone disappears behind interference. The blue estimate continues through the gap. Only the rings are verified. Look at the first returning reference in both recordings.',
 'Separate the recorded intensity from the estimated path. The tracking study suggests marking a common instant in each copy. The diamond marks frame 16.',
 'Borrow the signed distance from the resonance study. Compare the estimate and reference at the same time. Direction matters as much as length.',
 'P misses low in Vessel and high in Fan at frame 16. At frame 24 it is close in both. Try the complete study with and without the orange offset lines.'
 ]},
 crossing:{tab:'Motion',note:'The animation follows the first two seconds of three synthetic motion schedules.',refs:['tracking','signal'],links:['One instant','Two returns'],steps:[
 'Two lights travel along intersecting paths. Their starting positions and the two paths are fixed. Can you tell if they will meet?',
 'Copy the paths three times. Only the speed of the blue light changes. Start all three clocks together.',
 'Mark the two positions at the same instant in every copy. After one second the blue light on the right has already reached the intersection.',
 'At two seconds the orange light reaches the center in all three. Look for a blue dot inside an orange ring. Only the middle pair meets.'
 ]},
 loss:{tab:'Equal errors',note:'The replay uses all 25 one-minute readings from each synthetic trace. The short marks highlight selected differences.',refs:['mesh','epochs'],links:['Two scales','Checkpoints'],steps:[
 'Three thermometers record the same heating cycle. Each earns the same error score. In the overlay, which instrument would you suspect of a delay?',
 'Give each reading its own frame. Keep the time and temperature scales fixed across all three.',
 'Carry the same dashed reference into each frame. Compare the rising edge first, then the peak and the flat stretch at the start.',
 'The gaps reveal a two-minute lag, a flattened peak and a constant bias. All three mean squared errors round to 21.28 °C².'
 ]}
};
const journal=[
 ['products','When the calculation stays on the map','In the audio study each waveform kept its own path. Dot tried the same idea in space. Leave each multiplication at the site it belongs to, then try lining up the products in a row. Can you still follow the 5?'],
 ['signal','Two earlier studies meet in a spectrogram','A time marker from particle tracking meets a distance mark from resonance. Switch off the second borrowing and compare the same returns.'],
 ['shifts','When a borrowed line gets in the way','The stepped outline preserved order, but two model readers preferred the simpler control. A single point already exposed the interruption.'],
 ['sweep','An author’s note about marker size','The request was to keep dots, strokes and legend text in proportion. A controlled redraw tests whether the dots need to be there at all.']
];

// New studies are plain data. Keep unpublished notes, paths and source files out of this format.
const displayDate=iso=>new Date(iso+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const fortnight=iso=>iso.slice(0,8)+(Number(iso.slice(8))<16?'01':'16');
function selectionLabel(start){
 const end=new Date(start+'T00:00:00Z');
 if(end.getUTCDate()===1)end.setUTCDate(15);
 else end.setUTCMonth(end.getUTCMonth()+1,0);
 return Number(start.slice(8))+'–'+displayDate(end.toISOString().slice(0,10));
}
function validateSelections(rows){
 const check=ok=>{if(!ok)throw new Error('Invalid Atlas selection')};
 const ids=new Set(catalog.map(c=>c.id)), counts=new Map();
 const fields='date,id,limit,logic,name,reading,related,role,title,versions';
 const label=(v,n)=>typeof v==='string' && v.trim() && v.length<=n && !/[<>"&\u0000-\u001f]/.test(v);
 check(Array.isArray(rows));
 for(const row of rows){
  check(Object.keys(row).sort().join(',')===fields);
  const {id,date,name,title,role,logic,reading,limit,versions,related}=row;
  check(typeof id==='string' && /^dot-[a-z][a-z0-9-]{1,45}$/.test(id) && !id.endsWith('-off') && !ids.has(id));
  check(typeof date==='string' && /^20\d\d-\d\d-\d\d$/.test(date) && new Date(date+'T00:00:00Z').toISOString().slice(0,10)===date);
  const start=fortnight(date);
  counts.set(start,(counts.get(start)||0)+1);
  check(counts.get(start)<=2);
  check(Number.isInteger(role) && roleNames[role] && Number.isInteger(logic) && logicNames[logic]);
  check(label(name,38) && label(title,120) && label(reading,480) && label(limit,450));
  check(Array.isArray(versions) && versions.length===2 && versions[0]!==versions[1] && versions.every(v=>label(v,32)));
  check(Array.isArray(related) && related.length>=1 && related.length<=3 && related.every(key=>ids.has(key)));
  ids.add(id);
 }
}
