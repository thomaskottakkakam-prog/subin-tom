/* ==========================================================================
   BioQuest App Logic - Class 12 Biomolecules Portal
   ========================================================================== */

// --- 1. Global State Management ---
const state = {
    xp: parseInt(localStorage.getItem('bioquest_xp')) || 0,
    activeTab: 'dashboard',
    
    // Glucose Lab State
    unlockedDeductions: {
        chain: false,
        carbonyl: false,
        aldehyde: false,
        hydroxyls: false,
        primaryAlcohol: false
    },
    currentReagent: null,
    isLabLiquidHot: false,
    isLabLiquidStirred: false,
    
    // Linkage Game State
    activeLinkageLevel: 'peptide',
    selectedLeftGroup: null,
    selectedRightGroup: null,
    isBonded: false,
    
    // Vitamin Clinic State
    clinicCuredCount: 0,
    currentPatient: null,
    selectedVitamin: null,
    selectedFood: null
};

// --- Rank Calculator ---
function getRank(xp) {
    if (xp >= 600) return 'Bio-Guru';
    if (xp >= 350) return 'Biochemist';
    if (xp >= 150) return 'Apprentice';
    return 'Novice';
}

function updateStatsUI() {
    document.getElementById('user-score').innerText = state.xp;
    const rank = getRank(state.xp);
    document.getElementById('user-rank').innerText = rank;
    localStorage.setItem('bioquest_xp', state.xp);
}

function addXP(amount) {
    state.xp += amount;
    updateStatsUI();
    showToast(`+${amount} XP Gained!`, 'success');
}

// --- Toast System ---
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = 'fa-circle-info';
    if (type === 'success') icon = 'fa-circle-check';
    if (type === 'error') icon = 'fa-triangle-exclamation';
    
    toast.innerHTML = `
        <i class="fa-solid ${icon}"></i>
        <div class="toast-content">${message}</div>
    `;
    
    container.appendChild(toast);
    
    // Remove toast after animation completes
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s forwards ease-in';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// Add slideOut styles on the fly
const styleSheet = document.createElement('style');
styleSheet.innerText = `
@keyframes slideOut {
    to { transform: translateX(120%); opacity: 0; }
}
`;
document.head.appendChild(styleSheet);


// --- 2. Tab Navigation ---
document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const targetTab = btn.getAttribute('data-tab');
        switchTab(targetTab);
    });
});

document.querySelectorAll('.start-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const targetTab = btn.getAttribute('data-target');
        switchTab(targetTab);
    });
});

function switchTab(tabId) {
    // Hide active tabs
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    
    // Show new tab
    const btn = document.querySelector(`.nav-btn[data-tab="${tabId}"]`);
    const content = document.getElementById(tabId);
    
    if (btn && content) {
        btn.classList.add('active');
        content.classList.add('active');
        state.activeTab = tabId;
        
        // Custom actions when switching tabs
        if (tabId === 'glucose-lab') {
            resetLabState();
        } else if (tabId === 'linkage-builder') {
            loadLinkageLevel(state.activeLinkageLevel);
        } else if (tabId === 'vitamin-clinic') {
            loadNewPatient();
        }
        
        // Update top-bar page details
        const titles = {
            'dashboard': { title: 'Welcome to BioQuest', desc: 'Explore carbohydrates, proteins, nucleic acids, and vitamins through interactive experiments.' },
            'glucose-lab': { title: 'Glucose Structure Lab', desc: 'Add reagents and perform tests to elucidate the structure of D-Glucose.' },
            'linkage-builder': { title: 'Linkage Assembly Arena', desc: 'Remove water (H₂O) from monomer subunits to build biological bonds.' },
            'vitamin-clinic': { title: 'Vitamin Clinic', desc: 'Diagnose patients displaying vitamin deficiency symptoms and prescribe food sources.' }
        };
        
        document.getElementById('page-title').innerText = titles[tabId].title;
        document.getElementById('page-desc').innerText = titles[tabId].desc;
    }
}


// --- 3. Dashboard Syllabus Modals ---
const syllabusContent = {
    carbs: {
        title: 'Carbohydrates',
        icon: 'fa-wheat-awn',
        color: 'var(--color-carb)',
        body: `
            <p><strong>Carbohydrates</strong> are defined as optically active polyhydroxy aldehydes or ketones, or compounds which produce such units on hydrolysis.</p>
            
            <h4>Classification:</h4>
            <ul>
                <li><strong>Monosaccharides</strong>: Cannot be hydrolysed further into simpler carbohydrates (e.g., Glucose, Fructose, Ribose).</li>
                <li><strong>Oligosaccharides</strong>: Yield 2 to 10 monosaccharide units on hydrolysis (e.g., Sucrose $\\rightarrow$ Glucose + Fructose; Lactose $\\rightarrow$ Glucose + Galactose).</li>
                <li><strong>Polysaccharides</strong>: Yield a large number of monosaccharide units on hydrolysis (e.g., Starch, Cellulose, Glycogen). They are non-sugars.</li>
            </ul>

            <h4>Glucose Ring Structures:</h4>
            <p>Glucose has an aldehyde group but does not give Schiff's test or form hydrogen sulfite adduct. This indicates the absence of free $-CHO$ group. It exists in cyclic hemiacetal forms, resulting from ring closure between C1 and C5.</p>
            <ul>
                <li><strong>Anomers</strong>: Diastereomers that differ in configuration only at C-1 (anomeric carbon). These are $\\alpha$-D-glucose and $\\beta$-D-glucose.</li>
                <li><strong>Pyranose</strong>: Six-membered ring structure resembling Pyran.</li>
            </ul>

            <h4>Glycosidic Linkage:</h4>
            <p>The linkage formed between two monosaccharide units through an oxygen atom by the loss of a water molecule is called a glycosidic linkage.</p>
        `
    },
    proteins: {
        title: 'Proteins & Amino Acids',
        icon: 'fa-dumbbell',
        color: 'var(--color-protein)',
        body: `
            <p><strong>Proteins</strong> are high molecular mass polymers of $\\alpha$-amino acids linked together by peptide bonds.</p>
            
            <h4>Amino Acids:</h4>
            <p>Contain both an amino group ($-NH_2$) and a carboxyl group ($-COOH$). In aqueous solution, they exist as a <strong>Zwitterion</strong> (a dipolar ion carrying both positive and negative charges, making them amphoteric).</p>
            <ul>
                <li><strong>Essential Amino Acids</strong>: Cannot be synthesized by the body; must be taken in diet (e.g., Valine, Leucine).</li>
                <li><strong>Non-Essential Amino Acids</strong>: Can be synthesized in the body (e.g., Glycine, Alanine).</li>
            </ul>

            <h4>Peptide Bond:</h4>
            <p>A peptide bond ($-CO-NH-$) is formed by a condensation reaction between the carboxyl group of one amino acid and the amino group of another, with the elimination of water.</p>

            <h4>Protein Structure Classification:</h4>
            <ol>
                <li><strong>Primary Structure</strong>: Specific sequence of amino acids in a polypeptide chain.</li>
                <li><strong>Secondary Structure</strong>: Spatial arrangement of polypeptide chain ($\\alpha$-helix and $\\beta$-pleated sheet structures stabilized by hydrogen bonding).</li>
                <li><strong>Tertiary Structure</strong>: Overall folding of the polypeptide chains (held by hydrogen bonds, disulfide linkages, ionic bonds, van der Waals forces).</li>
                <li><strong>Quaternary Structure</strong>: Spatial arrangement of two or more polypeptide subunits relative to each other.</li>
            </ol>
            
            <h4>Denaturation of Proteins:</h4>
            <p>When a protein is subjected to physical changes (e.g., temperature) or chemical changes (e.g., pH), hydrogen bonds are disturbed. Globules unfold and helixes uncoil, causing the protein to lose its biological activity (e.g., coagulation of egg white on boiling).</p>
        `
    },
    nucleic: {
        title: 'Nucleic Acids',
        icon: 'fa-dna',
        color: 'var(--color-nucleic)',
        body: `
            <p><strong>Nucleic Acids</strong> are polynucleotides which serve as the chemical basis of heredity.</p>

            <h4>Chemical Composition:</h4>
            <p>Complete hydrolysis of a nucleic acid yields a pentose sugar, phosphoric acid, and nitrogen-containing heterocyclic bases.</p>
            <ul>
                <li><strong>Sugars</strong>: $\\beta$-D-ribose (in RNA) and $\\beta$-D-2-deoxyribose (in DNA).</li>
                <li><strong>Bases</strong>: Adenine (A), Guanine (G), Cytosine (C), and Thymine (T) in DNA. In RNA, Uracil (U) replaces Thymine.</li>
            </ul>

            <h4>Nucleosides vs. Nucleotides:</h4>
            <ul>
                <li><strong>Nucleoside</strong> = Sugar + Base (linked at C-1 of sugar).</li>
                <li><strong>Nucleotide</strong> = Sugar + Base + Phosphate Group (esterified at C-5' of sugar). Nucleotides link together via $3'-5'$ phosphodiester bonds to form nucleic acids.</li>
            </ul>

            <h4>DNA Double Helix:</h4>
            <p>James Watson and Francis Crick proposed a double strand helix structure. The two strands are complementary, held together by hydrogen bonds between specific base pairs: Adenine pairs with Thymine ($A = T$) via two H-bonds, and Guanine pairs with Cytosine ($G \\equiv C$) via three H-bonds.</p>
        `
    },
    vitamins: {
        title: 'Vitamins & Hormones',
        icon: 'fa-capsules',
        color: 'var(--color-vitamin)',
        body: `
            <p><strong>Vitamins</strong> are organic compounds required in the diet in small amounts to perform specific biological functions for normal maintenance of optimum growth and health of organisms.</p>
            
            <h4>Solubility Classification:</h4>
            <ul>
                <li><strong>Fat Soluble</strong>: Soluble in fats/oils but insoluble in water. Stored in liver and adipose tissues (Vitamins A, D, E, and K).</li>
                <li><strong>Water Soluble</strong>: Soluble in water. Must be supplied regularly in diet as they are readily excreted in urine and cannot be stored (Vitamins of B-complex, Vitamin C). Exception: Vitamin B12 is stored in the liver.</li>
            </ul>

            <h4>Key CBSE Vitamin Deficiencies Table:</h4>
            <table>
                <thead>
                    <tr>
                        <th>Vitamin</th>
                        <th>Chemical Name</th>
                        <th>Deficiency Disease</th>
                    </tr>
                </thead>
                <tbody>
                    <tr><td>Vitamin A</td><td>Retinol</td><td>Night Blindness, Xerophthalmia</td></tr>
                    <tr><td>Vitamin B₁</td><td>Thiamine</td><td>Beriberi (muscle weakness)</td></tr>
                    <tr><td>Vitamin B₂</td><td>Riboflavin</td><td>Cheilosis (cracked lips/mouth corners)</td></tr>
                    <tr><td>Vitamin B₆</td><td>Pyridoxine</td><td>Convulsions</td></tr>
                    <tr><td>Vitamin B₁₂</td><td>Cobalamin</td><td>Pernicious Anaemia (RBC deficiency)</td></tr>
                    <tr><td>Vitamin C</td><td>Ascorbic Acid</td><td>Scurvy (bleeding gums)</td></tr>
                    <tr><td>Vitamin D</td><td>Calciferol</td><td>Rickets (deformed bones in children)</td></tr>
                    <tr><td>Vitamin K</td><td>Phylloquinone</td><td>Delayed blood clotting (hemorrhage)</td></tr>
                </tbody>
            </table>
        `
    }
};

// Open Modals
document.querySelectorAll('.bio-card').forEach(card => {
    card.addEventListener('click', () => {
        const bioKey = card.getAttribute('data-bio');
        const content = syllabusContent[bioKey];
        if (content) {
            document.getElementById('modal-icon').className = `fa-solid ${content.icon} modal-header-icon`;
            document.getElementById('modal-icon').style.backgroundColor = `${content.color}22`;
            document.getElementById('modal-icon').style.color = content.color;
            document.getElementById('modal-title').innerText = content.title;
            document.getElementById('modal-body').innerHTML = content.body;
            
            // Trigger MathJax parsing
            if (window.MathJax) {
                MathJax.typesetPromise([document.getElementById('modal-body')]);
            }
            
            document.getElementById('bio-modal').classList.add('open');
        }
    });
});

// Close Modal
document.getElementById('modal-close-btn').addEventListener('click', closeModal);
document.getElementById('bio-modal').addEventListener('click', (e) => {
    if (e.target === document.getElementById('bio-modal')) closeModal();
});

function closeModal() {
    document.getElementById('bio-modal').classList.remove('open');
}


// --- 4. GLUCOSE STRUCTURE ELUCIDATION LAB ---
const reagentsData = {
    hi: {
        name: 'Concentrated Hydroiodic Acid (HI)',
        color: '#8b5cf6', // Purple
        equation: '\\[ \\text{Glucose } (C_6H_{12}O_6) \\xrightarrow{\\text{HI / } \\Delta} \\text{n-hexane } (CH_3-CH_2-CH_2-CH_2-CH_2-CH_3) \\]',
        deductionId: 'deduct-chain',
        inference: 'Heating glucose with HI for a prolonged time yields n-hexane, proving that all six carbons are linked in a straight chain.',
        requiresHeat: true,
        requiresStir: false,
        liquidColor: 'rgba(139, 92, 246, 0.4)',
        precipitateColor: 'transparent',
        precipitateHeight: '0px'
    },
    nh2oh: {
        name: 'Hydroxylamines (NH₂OH)',
        color: '#e2e8f0', // Clear
        equation: '\\[ \\text{Glucose} + NH_2OH \\xrightarrow{\\text{Stir}} \\text{Glucose Oxime } (CH=N-OH)-(CH-OH)_4-CH_2OH \\]',
        deductionId: 'deduct-carbonyl',
        inference: 'Glucose reacts with hydroxylamine to form an oxime (or with HCN to form cyanohydrin). This confirms the presence of a Carbonyl group (>C=O).',
        requiresHeat: false,
        requiresStir: true,
        liquidColor: 'rgba(255, 255, 255, 0.25)',
        precipitateColor: 'rgba(255, 255, 255, 0.8)',
        precipitateHeight: '20px'
    },
    br2: {
        name: 'Bromine Water (Br₂ Water)',
        color: '#f97316', // Orange
        equation: '\\[ \\text{Glucose } (CH(O)-(CH-OH)_4-CH_2OH) \\xrightarrow{\\text{Br}_2 \\text{ Water}} \\text{Gluconic Acid } (COOH-(CH-OH)_4-CH_2OH) \\]',
        deductionId: 'deduct-aldehyde',
        inference: 'Glucose gets oxidized to gluconic acid (a 6-carbon carboxylic acid) upon reaction with a mild oxidizing agent like bromine water. This indicates that the carbonyl group is an aldehyde group (-CHO).',
        requiresHeat: false,
        requiresStir: true,
        liquidColor: 'rgba(249, 115, 22, 0.1)', // Orange turns pale
        precipitateColor: 'transparent',
        precipitateHeight: '0px'
    },
    acetic: {
        name: 'Acetic Anhydride (Ac₂O)',
        color: '#f8fafc', // Clear
        equation: '\\[ \\text{Glucose} + 5(CH_3CO)_2O \\xrightarrow{\\Delta} \\text{Glucose Pentaacetate} + 5CH_3COOH \\]',
        deductionId: 'deduct-hydroxyls',
        inference: 'Acetylation of glucose with acetic anhydride yields glucose pentaacetate, which confirms the presence of five hydroxyl groups (-OH). Since glucose is a stable molecule, these five groups must be attached to five different carbon atoms.',
        requiresHeat: true,
        requiresStir: true,
        liquidColor: 'rgba(240, 240, 240, 0.3)',
        precipitateColor: 'rgba(255, 255, 255, 0.9)',
        precipitateHeight: '35px'
    },
    hno3: {
        name: 'Concentrated Nitric Acid (HNO₃)',
        color: '#eab308', // Yellow
        equation: '\\[ \\text{Glucose / Gluconic Acid} \\xrightarrow{\\text{conc. } HNO_3 / \\Delta} \\text{Saccharic Acid } (COOH-(CH-OH)_4-COOH) \\]',
        deductionId: 'deduct-primary-alcohol',
        inference: 'Oxidation of both glucose and gluconic acid with concentrated nitric acid yields saccharic acid (dicarboxylic acid). This indicates the presence of a primary alcoholic group (-CH₂OH) at the tail end of the glucose chain.',
        requiresHeat: true,
        requiresStir: false,
        liquidColor: 'rgba(234, 179, 8, 0.4)',
        precipitateColor: 'transparent',
        precipitateHeight: '0px'
    }
};

// Reagent Selection Click
document.querySelectorAll('.reagent-bottle').forEach(bottle => {
    bottle.addEventListener('click', () => {
        if (state.isBonded) return; // Lab locked during animation
        
        // Deselect previous
        document.querySelectorAll('.reagent-bottle').forEach(b => b.classList.remove('selected'));
        
        const reagentKey = bottle.getAttribute('data-reagent');
        state.currentReagent = reagentKey;
        bottle.classList.add('selected');
        
        // Trigger Pipette Dropping animation
        fillAndDropReagent(reagentKey);
    });
});

function fillAndDropReagent(reagentKey) {
    const data = reagentsData[reagentKey];
    const dropper = document.getElementById('dropper');
    const dropperDrop = document.getElementById('dropper-drop');
    
    // Set color variable
    dropper.style.setProperty('--reagent-color', data.color);
    dropper.style.transition = 'none';
    dropper.style.transform = 'translate(0, 0)';
    dropper.style.top = '-20px';
    dropper.style.right = '50px';
    dropper.classList.add('active');
    
    // Animate dropper moving over the test tube
    setTimeout(() => {
        dropper.style.transition = 'transform 0.8s cubic-bezier(0.25, 1, 0.5, 1), top 0.8s cubic-bezier(0.25, 1, 0.5, 1)';
        // Center of the test tube is roughly at a offset
        dropper.style.top = '-60px';
        dropper.style.transform = 'translateX(-115px)'; // Align with tube mouth
        
        // Drop droplet
        setTimeout(() => {
            dropperDrop.style.animation = 'drip 0.8s forwards ease-in';
            
            // Droplet hits the liquid
            setTimeout(() => {
                dropperDrop.style.animation = 'none';
                // Tube liquid receives color change slightly
                const tubeLiquid = document.getElementById('tube-liquid');
                tubeLiquid.style.backgroundColor = 'rgba(255,255,255,0.3)';
                
                // Retract dropper
                dropper.style.transform = 'translate(0, 0)';
                dropper.style.top = '-20px';
                setTimeout(() => dropper.classList.remove('active'), 600);
                
                // Enable reaction controls
                document.getElementById('btn-heat-tube').disabled = !data.requiresHeat;
                document.getElementById('btn-stir-tube').disabled = !data.requiresStir;
                
                // Status text updates
                let actionsNeeded = [];
                if (data.requiresHeat) actionsNeeded.push('Heating (Δ)');
                if (data.requiresStir) actionsNeeded.push('Stirring');
                
                document.getElementById('lab-status-text').innerHTML = `
                    Added <strong>${data.name}</strong> to Glucose solution. <br>
                    <span style="color: var(--color-carb); font-weight:600;">Action Required: ${actionsNeeded.join(' and ')}</span>
                `;
            }, 800);
        }, 900);
    }, 100);
}

// Heating Controls
document.getElementById('btn-heat-tube').addEventListener('click', () => {
    if (!state.currentReagent) return;
    const data = reagentsData[state.currentReagent];
    
    // Trigger flame animation
    const flame = document.getElementById('burner-flame');
    flame.classList.add('active');
    
    // Disable heat button
    document.getElementById('btn-heat-tube').disabled = true;
    
    // Bubbles and boiling in test tube
    const tubeLiquid = document.getElementById('tube-liquid');
    tubeLiquid.style.animation = 'flicker 0.2s infinite alternate';
    
    setTimeout(() => {
        flame.classList.remove('active');
        tubeLiquid.style.animation = 'none';
        state.isLabLiquidHot = true;
        checkLabReactionCompletion();
    }, 2500);
});

// Stirring Controls
document.getElementById('btn-stir-tube').addEventListener('click', () => {
    if (!state.currentReagent) return;
    const data = reagentsData[state.currentReagent];
    
    // Disable stir button
    document.getElementById('btn-stir-tube').disabled = true;
    
    // Stir animation (shake liquid)
    const tubeLiquid = document.getElementById('tube-liquid');
    tubeLiquid.style.transition = 'transform 0.1s ease';
    let count = 0;
    const interval = setInterval(() => {
        tubeLiquid.style.transform = count % 2 === 0 ? 'translateX(3px)' : 'translateX(-3px)';
        count++;
        if (count > 20) {
            clearInterval(interval);
            tubeLiquid.style.transform = 'none';
            tubeLiquid.style.transition = 'background-color 0.8s ease, height 0.8s ease';
            state.isLabLiquidStirred = true;
            checkLabReactionCompletion();
        }
    }, 100);
});

// Check if test was run correctly
function checkLabReactionCompletion() {
    const data = reagentsData[state.currentReagent];
    
    const heatOk = !data.requiresHeat || state.isLabLiquidHot;
    const stirOk = !data.requiresStir || state.isLabLiquidStirred;
    
    if (heatOk && stirOk) {
        // Successful reaction!
        const tubeLiquid = document.getElementById('tube-liquid');
        const pptLayer = document.getElementById('precipitate-layer');
        
        tubeLiquid.style.backgroundColor = data.liquidColor;
        pptLayer.style.backgroundColor = data.precipitateColor;
        pptLayer.style.height = data.precipitateHeight;
        
        // Show Equations & Inferences
        document.getElementById('lab-status-text').innerHTML = `
            <span style="color: var(--color-vitamin); font-weight:700;"><i class="fa-solid fa-circle-check"></i> Test Complete!</span><br>
            ${data.inference}
        `;
        
        document.getElementById('equation-box').innerHTML = data.equation;
        if (window.MathJax) {
            MathJax.typesetPromise([document.getElementById('equation-box')]);
        }
        
        // Unlock Map Deduction
        const deductLi = document.getElementById(data.deductionId);
        if (deductLi && deductLi.classList.contains('locked')) {
            deductLi.classList.remove('locked');
            deductLi.classList.add('unlocked');
            deductLi.querySelector('i').className = 'fa-solid fa-lock-open';
            
            // Update deduction status label
            const labelSpan = deductLi.querySelector('span');
            labelSpan.innerText = 'Unlocked & Verified';
            
            // Add XP
            addXP(50);
            
            // Mark deduction unlocked in state
            const stateKey = data.deductionId.replace('deduct-', '').replace(/-([a-z])/g, g => g[1].toUpperCase());
            state.unlockedDeductions[stateKey] = true;
            
            checkFullLabElucidation();
        }
    }
}

function checkFullLabElucidation() {
    const allUnlocked = Object.values(state.unlockedDeductions).every(v => v === true);
    if (allUnlocked) {
        setTimeout(() => {
            showToast('CONGRATULATIONS! You have fully elucidated the open-chain structure of D-Glucose!', 'success');
            addXP(100);
        }, 1500);
    }
}

// Reset Lab
document.getElementById('btn-reset-lab').addEventListener('click', resetLabState);

function resetLabState() {
    state.currentReagent = null;
    state.isLabLiquidHot = false;
    state.isLabLiquidStirred = false;
    
    // Clear selections
    document.querySelectorAll('.reagent-bottle').forEach(b => b.classList.remove('selected'));
    
    // Reset test tube
    const tubeLiquid = document.getElementById('tube-liquid');
    const pptLayer = document.getElementById('precipitate-layer');
    tubeLiquid.style.backgroundColor = 'rgba(255, 255, 255, 0.15)';
    pptLayer.style.height = '0px';
    
    // Reset buttons
    document.getElementById('btn-heat-tube').disabled = true;
    document.getElementById('btn-stir-tube').disabled = true;
    
    // Status text
    document.getElementById('lab-status-text').innerText = 'Select a reagent from the rack to start testing.';
    document.getElementById('equation-box').innerHTML = '\\[ C_6H_{12}O_6 \\xrightarrow{\\text{Reagent}} \\text{???} \\]';
    if (window.MathJax) {
        MathJax.typesetPromise([document.getElementById('equation-box')]);
    }
}


// --- 5. MACROMOLECULE LINKAGE BUILDER GAME ---

const linkagesData = {
    peptide: {
        title: 'Build a Peptide Bond',
        desc: 'Peptide bonds link &alpha;-amino acids to form polypeptides and proteins. Click the reactive carboxylic acid group <strong>-OH</strong> from Glycine and the amino group <strong>-H</strong> from Alanine to eliminate water ($H_2O$) and couple the molecules.',
        leftTitle: 'Glycine Subunit',
        leftHtml: `
            <div class="chemical-formula">
                <span>H₂N-CH₂-CO</span>
                <span class="atom-group reactive-group" data-side="left" data-part="oh">-OH</span>
            </div>
        `,
        rightTitle: 'Alanine Subunit',
        rightHtml: `
            <div class="chemical-formula">
                <span class="atom-group reactive-group" data-side="right" data-part="h">-H</span>
                <span>-NH-CH(CH₃)-COOH</span>
            </div>
        `,
        productHtml: `
            <div class="chemical-formula" style="position:relative;">
                <span class="linkage-label-bubble">Peptide Bond</span>
                <span>H₂N-CH₂-</span>
                <strong style="color:var(--color-protein); text-shadow:0 0 10px var(--color-protein-glow); border-bottom: 2px solid var(--color-protein); padding:2px 4px;">CO-NH</strong>
                <span>-CH(CH₃)-COOH</span>
            </div>
            <h5 style="margin-top: 1rem; color: var(--color-protein); font-weight:700;">GLYCYLALANINE (Dipeptide)</h5>
        `,
        successInfo: 'Fantastic! By eliminating water ($H_2O$), a covalent amide link ($-CO-NH-$) forms. This is the fundamental linkage forming protein chains.'
    },
    glycosidic: {
        title: 'Build a Glycosidic Linkage',
        desc: 'Glycosidic linkages unite monosaccharide rings to build disaccharides like Sucrose. Select the <strong>C1-OH</strong> of &alpha;-D-Glucose and the <strong>C2-OH (H part)</strong> of &beta;-D-Fructose to eliminate water and link the rings via oxygen.',
        leftTitle: '&alpha;-D-Glucose (C1)',
        leftHtml: `
            <div class="chemical-formula">
                <span>[Glucose Ring C1]</span>
                <span class="atom-group reactive-group" data-side="left" data-part="oh">-OH</span>
            </div>
        `,
        rightTitle: '&beta;-D-Fructose (C2)',
        rightHtml: `
            <div class="chemical-formula">
                <span class="atom-group reactive-group" data-side="right" data-part="h">-H</span>
                <span>-O-[C2 Ring Fructose]</span>
            </div>
        `,
        productHtml: `
            <div class="chemical-formula" style="position:relative;">
                <span class="linkage-label-bubble">1,2-Glycosidic Linkage</span>
                <span>[Glucose C1]</span>
                <strong style="color:var(--color-carb); text-shadow:0 0 10px var(--color-carb-glow); border-bottom: 2px solid var(--color-carb); padding:2px 4px;">-O-</strong>
                <span>[C2 Fructose]</span>
            </div>
            <h5 style="margin-top: 1rem; color: var(--color-carb); font-weight:700;">SUCROSE (Disaccharide)</h5>
        `,
        successInfo: 'Brilliant! You synthesized Sucrose by forming a C1-O-C2 glycosidic linkage. Notice that since both reducing carbonyl carbons (C1 of glucose and C2 of fructose) are involved in bonding, Sucrose is a <strong>non-reducing sugar</strong>!'
    },
    phospho: {
        title: 'Build a Phosphodiester Linkage',
        desc: 'Phosphodiester linkages form the backbone of DNA and RNA polymers. Click the <strong>C3\'-OH</strong> of Sugar 1 and the acid <strong>-H</strong> of the C5\' Phosphate of Nucleotide 2 to connect them.',
        leftTitle: 'Nucleotide 1 (Sugar C3\')',
        leftHtml: `
            <div class="chemical-formula">
                <span>[Sugar C3']</span>
                <span class="atom-group reactive-group" data-side="left" data-part="oh">-OH</span>
            </div>
        `,
        rightTitle: 'Nucleotide 2 (Phosphate C5\')',
        rightHtml: `
            <div class="chemical-formula">
                <span class="atom-group reactive-group" data-side="right" data-part="h">-H</span>
                <span>-O-PO₂(O⁻)-O-[Sugar C5']</span>
            </div>
        `,
        productHtml: `
            <div class="chemical-formula" style="position:relative;">
                <span class="linkage-label-bubble">3'-5' Phosphodiester Linkage</span>
                <span>[Sugar C3']</span>
                <strong style="color:var(--color-nucleic); text-shadow:0 0 10px var(--color-nucleic-glow); border-bottom: 2px solid var(--color-nucleic); padding:2px 4px;">-O-P(=O)(O⁻)-O-</strong>
                <span>[Sugar C5']</span>
            </div>
            <h5 style="margin-top: 1rem; color: var(--color-nucleic); font-weight:700;">DINUCLEOTIDE BACKBONE</h5>
        `,
        successInfo: 'Excellent! Nucleotides polymerize via 3\'-5\' phosphodiester linkages. This repeating sugar-phosphate backbone holds genetic sequences stable in double helix strands.'
    }
};

// Switch Linkage Level
document.querySelectorAll('.btn-linkage').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.btn-linkage').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.activeLinkageLevel = btn.getAttribute('data-level');
        loadLinkageLevel(state.activeLinkageLevel);
    });
});

function loadLinkageLevel(levelKey) {
    const data = linkagesData[levelKey];
    if (!data) return;
    
    state.selectedLeftGroup = null;
    state.selectedRightGroup = null;
    state.isBonded = false;
    
    // Update labels & descriptions
    document.getElementById('builder-task-title').innerText = data.title;
    document.getElementById('linkage-desc').innerHTML = data.desc;
    
    // Load reactive molecule nodes
    const molLeft = document.getElementById('mol-left');
    const molRight = document.getElementById('mol-right');
    molLeft.classList.remove('success');
    molRight.classList.remove('success');
    
    molLeft.innerHTML = `
        <h5>${data.leftTitle}</h5>
        <div class="chemical-display">${data.leftHtml}</div>
    `;
    
    molRight.innerHTML = `
        <h5>${data.rightTitle}</h5>
        <div class="chemical-display">${data.rightHtml}</div>
    `;
    
    // Reset Center Linkage elements
    const h2oZone = document.getElementById('h2o-zone');
    h2oZone.className = 'water-elimination-zone';
    h2oZone.style.animation = 'pulseBorder 2s infinite';
    h2oZone.style.transform = 'scale(1)';
    h2oZone.style.opacity = '1';
    
    const connector = document.getElementById('bond-connector');
    connector.className = 'connector-line';
    
    // Enable click listeners
    const leftClickable = molLeft.querySelector('.reactive-group');
    const rightClickable = molRight.querySelector('.reactive-group');
    
    leftClickable.addEventListener('click', () => {
        if (state.isBonded) return;
        state.selectedLeftGroup = state.selectedLeftGroup ? null : 'oh';
        leftClickable.classList.toggle('selected', !!state.selectedLeftGroup);
        checkSelectionState();
    });
    
    rightClickable.addEventListener('click', () => {
        if (state.isBonded) return;
        state.selectedRightGroup = state.selectedRightGroup ? null : 'h';
        rightClickable.classList.toggle('selected', !!state.selectedRightGroup);
        checkSelectionState();
    });
    
    document.getElementById('btn-bond-molecules').disabled = true;
}

function checkSelectionState() {
    const active = state.selectedLeftGroup && state.selectedRightGroup;
    document.getElementById('btn-bond-molecules').disabled = !active;
    
    const h2oZone = document.getElementById('h2o-zone');
    h2oZone.classList.toggle('active', !!active);
}

// Eliminate Water and Bond trigger
document.getElementById('btn-bond-molecules').addEventListener('click', () => {
    if (!state.selectedLeftGroup || !state.selectedRightGroup) return;
    
    state.isBonded = true;
    document.getElementById('btn-bond-molecules').disabled = true;
    
    // 1. Water Evaporation Animation
    const h2oZone = document.getElementById('h2o-zone');
    h2oZone.classList.add('evaporated');
    
    // 2. Connector glowing animation
    setTimeout(() => {
        const connector = document.getElementById('bond-connector');
        connector.classList.add('bonded');
        
        // 3. Slide molecules together and show product
        setTimeout(() => {
            const levelData = linkagesData[state.activeLinkageLevel];
            
            const molLeft = document.getElementById('mol-left');
            const molRight = document.getElementById('mol-right');
            molLeft.classList.add('success');
            molRight.classList.add('success');
            
            // Merge into center
            const assemblyArena = document.getElementById('assembly-arena');
            assemblyArena.innerHTML = `
                <div class="chemical-display animate-float" style="padding: 2rem; background-color: rgba(255,255,255,0.02); border: 2px solid var(--color-vitamin); border-radius: 16px;">
                    ${levelData.productHtml}
                </div>
            `;
            
            document.getElementById('linkage-desc').innerHTML = `
                <div style="color:var(--color-vitamin); font-weight:700; margin-bottom: 0.5rem;"><i class="fa-solid fa-square-check"></i> Synthesis Complete!</div>
                ${levelData.successInfo}
            `;
            
            // Award XP
            addXP(75);
        }, 1000);
    }, 1000);
});

// Reset Builder
document.getElementById('btn-reset-builder').addEventListener('click', () => {
    // Restore layout
    const assemblyArena = document.getElementById('assembly-arena');
    assemblyArena.innerHTML = `
        <div class="molecules-container">
            <div class="molecule-piece" id="mol-left"></div>
            <div class="bonding-bridge">
                <div class="water-elimination-zone" id="h2o-zone">
                    <i class="fa-solid fa-droplet droplet-icon"></i>
                    <span class="h2o-label">H₂O</span>
                </div>
                <div class="connector-line" id="bond-connector"></div>
            </div>
            <div class="molecule-piece" id="mol-right"></div>
        </div>
    `;
    loadLinkageLevel(state.activeLinkageLevel);
});


// --- 6. VITAMIN CLINIC GAME ---

const patientDatabase = [
    {
        name: 'Alex Johnson',
        age: 24,
        symptom: 'Doctor, my vision gets extremely blurry at dusk, and my eyes feel like sandpaper. They are so dry and irritated all the time.',
        deficientVitamin: 'A',
        chemName: 'Retinol',
        disease: 'Night Blindness & Xerophthalmia',
        correctFood: 'carrot',
        correctFoodLabel: 'Carrots & Fish Oil',
        comment: 'Correct! Deficiency of Vitamin A (Retinol) causes night blindness and hardening of the cornea (xerophthalmia). Carrots are rich in beta-carotenes, a Vitamin A precursor.'
    },
    {
        name: 'Mrs. Sharma',
        age: 56,
        symptom: 'I feel extremely weak, doctor. My muscles feel limp and powerless, and I keep getting tingling sensations in my limbs. Getting out of bed is a struggle.',
        deficientVitamin: 'B1',
        chemName: 'Thiamine',
        disease: 'Beriberi',
        correctFood: 'yeast',
        correctFoodLabel: 'Yeast & Whole Cereals',
        comment: 'Great diagnosis! Vitamin B1 (Thiamine) deficiency results in Beriberi (weakness of muscles and nerve damage). Yeast and whole grains are excellent thiamine sources.'
    },
    {
        name: 'Rohan Gupta',
        age: 19,
        symptom: 'It hurts so much to speak. The corners of my mouth have split open, my lips are cracked, and my tongue feels inflamed and red.',
        deficientVitamin: 'B2',
        chemName: 'Riboflavin',
        disease: 'Cheilosis',
        correctFood: 'milk',
        correctFoodLabel: 'Milk & Egg White',
        comment: 'Spot on! Cracks at corners of the mouth (cheilosis) is the classic sign of Vitamin B2 (Riboflavin) deficiency. Milk, egg whites, and green veggies are rich in B2.'
    },
    {
        name: 'Maya Sen',
        age: 31,
        symptom: 'My gums keep bleeding every time I brush my teeth. I also noticed that the scrapes and bruises I got last week are not healing up at all.',
        deficientVitamin: 'C',
        chemName: 'Ascorbic Acid',
        disease: 'Scurvy',
        correctFood: 'citrus',
        correctFoodLabel: 'Citrus Fruits & Amla',
        comment: 'Wonderful work! Scurvy (bleeding gums, delayed wound healing) is caused by Vitamin C (Ascorbic Acid) deficiency. Citrus fruits like lemon, oranges, and Amla (Indian gooseberry) are loaded with it.'
    },
    {
        name: 'Chintu',
        age: 6,
        symptom: 'My child is having trouble walking properly. His knees bend outwards and touch, and his bones feel soft and easily flexible.',
        deficientVitamin: 'D',
        chemName: 'Calciferol',
        disease: 'Rickets',
        correctFood: 'eggyolk',
        correctFoodLabel: 'Egg Yolk & Sunlight',
        comment: 'Perfect! Deformed, soft bones in children (Rickets) is caused by Vitamin D (Calciferol) deficiency. Egg yolk, fish oils, and sunlight exposure synthesis help correct it.'
    },
    {
        name: 'David Miller',
        age: 42,
        symptom: 'I got a minor cut shaving this morning and it wouldn\'t stop bleeding for almost half an hour. My blood seems to take a long time to clot.',
        deficientVitamin: 'K',
        chemName: 'Phylloquinone',
        disease: 'Hemorrhage / Delayed Clotting',
        correctFood: 'greenveg',
        correctFoodLabel: 'Green Leafy Vegetables',
        comment: 'Excellent! Vitamin K (Phylloquinone) plays a critical role in clotting factor synthesis. Deficiency leads to hemorrhage and prolonged bleeding times.'
    }
];

const vitaminsList = [
    { label: 'Vit A', key: 'A' },
    { label: 'Vit B₁', key: 'B1' },
    { label: 'Vit B₂', key: 'B2' },
    { label: 'Vit C', key: 'C' },
    { label: 'Vit D', key: 'D' },
    { label: 'Vit K', key: 'K' }
];

const foodsList = [
    { label: 'Carrots / Fish Oil', key: 'carrot', icon: 'fa-carrot' },
    { label: 'Yeast / Cereals', key: 'yeast', icon: 'fa-wheat-awn' },
    { label: 'Milk / Egg White', key: 'milk', icon: 'fa-glass-water' },
    { label: 'Citrus Fruits / Amla', key: 'citrus', icon: 'fa-lemon' },
    { label: 'Egg Yolk / Sunlight', key: 'eggyolk', icon: 'fa-sun' },
    { label: 'Green Vegetables', key: 'greenveg', icon: 'fa-leaf' }
];

// Initialize buttons
function buildClinicUI() {
    const vitContainer = document.getElementById('vitamin-options');
    vitContainer.innerHTML = '';
    vitaminsList.forEach(v => {
        const btn = document.createElement('button');
        btn.className = 'vit-opt-btn';
        btn.innerText = v.label;
        btn.setAttribute('data-key', v.key);
        btn.addEventListener('click', () => {
            document.querySelectorAll('.vit-opt-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            state.selectedVitamin = v.key;
            validateClinicForm();
        });
        vitContainer.appendChild(btn);
    });

    const foodContainer = document.getElementById('food-options');
    foodContainer.innerHTML = '';
    foodsList.forEach(f => {
        const btn = document.createElement('button');
        btn.className = 'food-opt-btn';
        btn.innerHTML = `<i class="fa-solid ${f.icon}"></i> ${f.label}`;
        btn.setAttribute('data-key', f.key);
        btn.addEventListener('click', () => {
            document.querySelectorAll('.food-opt-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            state.selectedFood = f.key;
            validateClinicForm();
        });
        foodContainer.appendChild(btn);
    });
}

function validateClinicForm() {
    const active = state.selectedVitamin && state.selectedFood;
    document.getElementById('btn-submit-treatment').disabled = !active;
}

function loadNewPatient() {
    // Reset selection state
    state.selectedVitamin = null;
    state.selectedFood = null;
    document.querySelectorAll('.vit-opt-btn').forEach(b => b.classList.remove('selected'));
    document.querySelectorAll('.food-opt-btn').forEach(b => b.classList.remove('selected'));
    document.getElementById('btn-submit-treatment').disabled = true;
    
    // Choose random patient
    const randIndex = Math.floor(Math.random() * patientDatabase.length);
    const patient = patientDatabase[randIndex];
    state.currentPatient = patient;
    
    // Update elements
    document.getElementById('patient-name').innerText = patient.name;
    document.getElementById('patient-age').innerText = `Age: ${patient.age}`;
    document.getElementById('symptom-text').innerText = patient.symptom;
    
    // Set face to sad
    const avatar = document.getElementById('patient-avatar');
    avatar.querySelector('.mouth').className = 'mouth sad';
    avatar.style.borderColor = 'rgba(255, 255, 255, 0.1)';
}

document.getElementById('btn-submit-treatment').addEventListener('click', () => {
    if (!state.selectedVitamin || !state.selectedFood) return;
    
    const p = state.currentPatient;
    const isVitCorrect = state.selectedVitamin === p.deficientVitamin;
    const isFoodCorrect = state.selectedFood === p.correctFood;
    
    if (isVitCorrect && isFoodCorrect) {
        // Diagnosis is correct!
        addXP(50);
        state.clinicCuredCount++;
        document.getElementById('clinic-cured').innerText = state.clinicCuredCount;
        
        // Progress bar updates
        const shiftPct = Math.min((state.clinicCuredCount / 5) * 100, 100);
        document.getElementById('shift-bar').style.width = `${shiftPct}%`;
        
        // Adjust Avatar Face to Happy
        const avatar = document.getElementById('patient-avatar');
        avatar.querySelector('.mouth').className = 'mouth happy';
        avatar.style.borderColor = 'var(--color-vitamin)';
        
        document.getElementById('symptom-text').innerHTML = `
            <span style="color:var(--color-vitamin); font-weight:700; font-size:1.05rem;"><i class="fa-solid fa-face-smile"></i> Cured!</span><br>
            <strong>Prescription Notes</strong>: ${p.comment}
        `;
        
        if (state.clinicCuredCount >= 5) {
            setTimeout(() => {
                showToast('SHIFT COMPLETED! You cured 5 patients. +100 bonus XP!', 'success');
                addXP(100);
                state.clinicCuredCount = 0;
                document.getElementById('clinic-cured').innerText = 0;
                document.getElementById('shift-bar').style.width = '0%';
            }, 2000);
        }
        
        // Load next patient after delay
        setTimeout(() => {
            loadNewPatient();
        }, 4000);
        
    } else {
        // Incorrect diagnosis
        showToast('Treatment failed! The symptoms do not match your prescription. Review the medical references.', 'error');
        
        // Subtract tiny XP or just guide them
        addXP(-10);
        
        // Reset selections
        state.selectedVitamin = null;
        state.selectedFood = null;
        document.querySelectorAll('.vit-opt-btn').forEach(b => b.classList.remove('selected'));
        document.querySelectorAll('.food-opt-btn').forEach(b => b.classList.remove('selected'));
        document.getElementById('btn-submit-treatment').disabled = true;
    }
});


// --- Initialize Application on Load ---
window.addEventListener('DOMContentLoaded', () => {
    updateStatsUI();
    buildClinicUI();
    
    // Particle background molecules generator
    const bg = document.getElementById('molecular-bg');
    for (let i = 0; i < 15; i++) {
        const p = document.createElement('div');
        p.style.position = 'absolute';
        p.style.width = `${Math.random() * 60 + 20}px`;
        p.style.height = p.style.width;
        p.style.borderRadius = '50%';
        p.style.backgroundColor = 'rgba(255, 255, 255, 0.015)';
        p.style.border = '1px solid rgba(255, 255, 255, 0.04)';
        p.style.left = `${Math.random() * 100}%`;
        p.style.top = `${Math.random() * 100}%`;
        p.style.pointerEvents = 'none';
        p.style.animation = `pulseGlow ${Math.random() * 10 + 10}s infinite alternate`;
        bg.appendChild(p);
    }
});
