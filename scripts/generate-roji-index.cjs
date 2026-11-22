const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const srcRojiDir = path.join(rootDir, 'roji');
const destRojiDir = path.join(rootDir, 'public', 'roji');

// Helper to format bytes
function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

// Map of topics and metadata for Neural Networks practical programs and assets
const topics = {
  '01_basic_nn_tensorflow.py': {
    q: '01',
    category: 'nn',
    title: 'Basic Neural Network using TensorFlow',
    desc: 'Single Dense neuron learns y = 2x. Compiled with SGD optimizer and MSE loss over 100 epochs to predict y for x=4.0.',
    expected: 'Predicted Output: [[8.000...]] (approximating 8.0)'
  },
  '02_basic_nn_pytorch.py': {
    q: '02',
    category: 'nn',
    title: 'Basic Neural Network using PyTorch',
    desc: 'nn.Linear(1, 1) trained with SGD (lr=0.01) to learn y = 2x with MSE loss over 100 epochs, predicting for x=4.0.',
    expected: 'Predicted Output: ~7.99... (approximating 8.0)'
  },
  '03_single_neuron_numpy.py': {
    q: '03',
    category: 'nn',
    title: 'Single Artificial Neuron using NumPy',
    desc: 'Fundamental linear neuron forward pass: Output = np.dot(inputs, weights) + bias with inputs=[2, 3], weights=[0.5, 0.8], bias=1.',
    expected: 'Inputs: [2 3], Weights: [0.5 0.8], Bias: 1, Output: 4.4'
  },
  '04_visualize_activation_functions.py': {
    q: '04',
    category: 'nn',
    title: 'Visualize Activation Functions (Sigmoid vs ReLU)',
    desc: 'Plots standard Sigmoid (1 / (1 + exp(-x))) and ReLU (max(0, x)) curves over interval [-5, 5] using NumPy and Matplotlib.',
    expected: 'Matplotlib curves displaying Sigmoid (0 to 1 S-curve) alongside non-linear ReLU (0 for x<0, linear for x>=0).'
  },
  '05_feedforward_nn_forward_propagation.py': {
    q: '05',
    category: 'nn',
    title: 'Feedforward Neural Network - Forward Propagation',
    desc: 'PyTorch Sequential model (Linear(1,2) -> ReLU -> Linear(2,1)) executing forward propagation pass on a small 1D dataset.',
    expected: 'Output tensor of shape (4, 1) with transformed linear activations.'
  },
  '06_xor_neural_network_original.py': {
    q: '06',
    category: 'nn',
    title: 'Train Neural Network on XOR (Original Lab Code)',
    desc: '2 hidden sigmoid units trained with SGD (lr=0.5) over 5000 epochs to solve non-linear XOR logic gate. (See 06B for improved version).',
    expected: 'Predicted probabilities for [[0,0], [0,1], [1,0], [1,1]] approximating [0, 1, 1, 0].'
  },
  '06b_xor_neural_network_improved.py': {
    q: '06B',
    category: 'nn',
    title: 'XOR Logic Gate - Improved Version (Adam + BCE)',
    desc: '4 hidden units with Adam optimizer (lr=0.1) and BCELoss for 100% reliable convergence on XOR; prints continuous probabilities and rounded binary classes.',
    expected: 'Predicted Probabilities: [[~0.0], [~1.0], [~1.0], [~0.0]] and Predicted Classes: [[0.], [1.], [1.], [0.]].'
  },
  '07_backpropagation_simple_expression.py': {
    q: '07',
    category: 'nn',
    title: 'Backpropagation for a Simple Mathematical Expression',
    desc: 'Computes exact analytical gradient using PyTorch Autograd: y = x^2 + 3x + 1; computes dy/dx at x = 2.0 (expected dy/dx = 2(2) + 3 = 7).',
    expected: 'Gradient: tensor(7.)'
  },
  '08_gradient_descent_learning_rates.py': {
    q: '08',
    category: 'nn',
    title: 'Gradient Descent - Loss vs Epochs for Different Learning Rates',
    desc: 'Simulates parameter optimization for y = w * x (x=2, y=4) comparing convergence loss curves between learning rates lr = 0.1 and lr = 0.01 over 20 epochs.',
    expected: 'Comparative Matplotlib plot displaying rapid loss drop for lr=0.1 vs slower descent for lr=0.01.'
  },
  '09_basic_classifier_pytorch.py': {
    q: '09',
    category: 'nn',
    title: 'Basic Binary Classifier using PyTorch',
    desc: 'Single logistic unit (Linear + Sigmoid) trained with BCE loss and SGD (lr=0.1) to classify 1D threshold dataset into binary classes {0, 1}.',
    expected: 'Predicted Probabilities close to [0, 0, 1, 1] and Predicted Classes [[0.], [0.], [1.], [1.]].'
  },
  '10_conv2d_image_pytorch.py': {
    q: '10',
    category: 'cnn',
    title: '2D Convolution on an Image using PyTorch',
    desc: 'Applies 3x3 vertical edge detection kernel on a 5x5 matrix using torch.nn.functional.conv2d producing a 3x3 convolution feature map.',
    expected: 'Input 5x5 image, 3x3 vertical edge kernel, and resulting 3x3 filtered convolution tensor.'
  },
  '11_edge_blur_sharpen_filters.py': {
    q: '11',
    category: 'cnn',
    title: 'Edge Detection, Blurring, and Sharpening Filter Kernels',
    desc: 'Applies three classic spatial convolution kernels (Vertical Edge, 3x3 Box Blur, Laplacian Sharpening) on the same 5x5 image tensor.',
    expected: 'Comparative terminal printout of Edge Detection, Averaging Blur, and Sharpened convolution outputs.'
  },
  '12_visualize_feature_map.py': {
    q: '12',
    category: 'cnn',
    title: 'Visualize Feature Map after Convolution',
    desc: 'Computes 2D convolution with a vertical edge filter and visualizes the resulting spatial feature activations as a grayscale Matplotlib heatmap with colorbar.',
    expected: 'Feature map tensor values and grayscale visual display of filtered edge intensities.'
  },
  '13_conv_dimensions_stride_padding.py': {
    q: '13',
    category: 'cnn',
    title: 'Convolution Output Dimensions for Stride & Padding',
    desc: 'Applies 3x3 convolution on 32x32 input across 4 combinations: (Stride=1, Pad=0 -> 30x30), (Stride=2, Pad=0 -> 15x15), (Stride=1, Pad=1 -> 32x32), (Stride=2, Pad=1 -> 16x16).',
    expected: 'Output shapes: [1, 1, 30, 30], [1, 1, 15, 15], [1, 1, 32, 32], and [1, 1, 16, 16].'
  },
  '14_simple_cnn_image_classification.py': {
    q: '14',
    category: 'cnn',
    title: 'Simple CNN Architecture for Image Classification',
    desc: 'Conv2d(1,8,3) -> ReLU -> MaxPool2d(2) -> Flatten -> Linear(8*13*13, 10). Demonstrates shape transitions for a 28x28 grayscale image.',
    expected: 'Model architecture definition, input shape (1, 1, 28, 28), and output class scores tensor of shape (1, 10).'
  },
  '15_max_pooling_vs_avg_pooling.py': {
    q: '15',
    category: 'cnn',
    title: 'Max Pooling vs Average Pooling',
    desc: 'Downsamples a 4x4 feature matrix using 2x2 spatial pooling comparing MaxPool2d (extracts maximum intensity) with AvgPool2d (computes local mean).',
    expected: 'Original 4x4 matrix, 2x2 Max Pooling output [[6, 8], [14, 16]], and 2x2 Average Pooling output [[3.5, 5.5], [11.5, 13.5]].'
  },
  '16_pooling_dimensionality_reduction.py': {
    q: '16',
    category: 'cnn',
    title: 'Dimensionality Reduction Effect of Pooling',
    desc: 'Demonstrates spatial dimension compression and parameter reduction using 2x2 max pooling on a 4x4 feature tensor.',
    expected: 'Input shape (1, 1, 4, 4) downsampled 4x into output shape (1, 1, 2, 2).'
  },
  '17_transfer_learning_resnet18.py': {
    q: '17',
    category: 'cnn',
    title: 'Transfer Learning using Pre-trained ResNet18',
    desc: 'Loads pre-trained ResNet18, freezes convolutional backbone weights, replaces final FC classification layer for 5 target classes, and fine-tunes with Adam optimizer.',
    expected: 'Training progress across 3 epochs and inference output shape (1, 5) with predicted target class.'
  },
  '18_basic_rnn_sequence_prediction.py': {
    q: '18',
    category: 'advanced',
    title: 'Basic RNN to Predict Next Value in Sequence',
    desc: 'Trains an Elman RNN (input_size=1, hidden_size=5) + Linear head on sequences [1,2,3]->4, [2,3,4]->5, [3,4,5]->6 to forecast the next numerical value following [4,5,6].',
    expected: 'Predicted continuous value close to 7.0 (target next value in sequence).'
  },
  '19_cnn_image_classification_model.py': {
    q: '19',
    category: 'cnn',
    title: 'CNN-based Image Classification Model Inference',
    desc: 'Renders an input sample image with Matplotlib, passes through a 5-layer CNN, and outputs class logits and predicted class index (argmax).',
    expected: 'Matplotlib grayscale input image plot, Output Shape: (1, 10), class logits, and predicted class index.'
  },
  '20_basic_gan_synthetic_images.py': {
    q: '20',
    category: 'advanced',
    title: 'Basic GAN to Generate Synthetic Images',
    desc: 'Constructs Generator (Linear 100->128->784->Sigmoid) mapping latent noise to 28x28 image and Discriminator (Linear 784->128->1->Sigmoid) outputting real/fake authenticity score.',
    expected: '28x28 generated synthetic image plot, generated shape (28, 28), and discriminator score.'
  },
  '21_kmeans_clustering_pytorch.py': {
    q: '21',
    category: 'advanced',
    title: 'K-Means Clustering using PyTorch',
    desc: 'Pure PyTorch tensor implementation of K-Means clustering (k=3) on 30 2D data points using torch.cdist for pairwise Euclidean distance and centroid updating.',
    expected: 'Converged centroids coordinates and 2D scatter plot showing 3 colored clusters with red "X" centroid markers.'
  },
  '22_pca_iris_pytorch.py': {
    q: '22',
    category: 'advanced',
    title: 'PCA on Iris Dataset using PyTorch',
    desc: 'Performs Principal Component Analysis from scratch using PyTorch: mean centering, sample covariance matrix, eigen-decomposition (torch.linalg.eigh), and projection onto top 2 PCs.',
    expected: 'Sorted eigenvalues, top 2 principal components, first 5 transformed coordinates, Original Shape (150, 4), and Reduced Shape (150, 2).'
  },
  'requirements.txt': {
    category: 'config',
    title: 'Python Dependencies',
    desc: 'Python package requirements file specifying torch, torchvision, tensorflow, numpy, matplotlib, and scikit-learn.',
    expected: 'Pip requirements definition.'
  },
  'setup.bat': {
    category: 'config',
    title: '1-Click Windows Setup Script',
    desc: 'Automated batch script to check Python, upgrade pip, install all dependencies from requirements.txt, and verify installation.',
    expected: 'Windows batch automation script.'
  },
  'README.md': {
    category: 'manuals',
    title: 'Laboratory Documentation & Guide',
    desc: 'Comprehensive markdown documentation with syllabus question list, run instructions, and setup steps.',
    expected: 'Markdown syllabus documentation.'
  },
  'neural_networks_practical.zip': {
    category: 'config',
    title: 'All-in-One Neural Networks ZIP Bundle',
    desc: 'Complete downloadable archive containing all 23 practical programs, setup script, requirements, and documentation.',
    expected: 'Compressed ZIP archive.'
  }
};

if (!fs.existsSync(destRojiDir)) {
  fs.mkdirSync(destRojiDir, { recursive: true });
}

// Filter files from destRojiDir, excluding index.html and duplicate compatibility zips
const fileList = fs.readdirSync(destRojiDir).filter(f =>
  f !== 'index.html' &&
  f !== 'dip_practical_programs.zip' &&
  f !== 'nn_practical_programs.zip'
);

// Helper to get program question number
function getQuestionNum(file) {
  if (topics[file] && topics[file].q) {
    if (topics[file].q.endsWith('B')) {
      return parseFloat(topics[file].q) + 0.5;
    }
    return parseFloat(topics[file].q);
  }
  const match = file.match(/^(\d+)/);
  if (match) return parseFloat(match[1]);
  return 999;
}

// Sort files logically:
// 1. ZIP archive
// 2. README.md
// 3. Programs 01 to 22 in question order
// 4. Config / batch scripts
fileList.sort((a, b) => {
  if (a.endsWith('.zip')) return -1;
  if (b.endsWith('.zip')) return 1;
  if (a === 'README.md') return -1;
  if (b === 'README.md') return 1;

  const isPyA = a.endsWith('.py');
  const isPyB = b.endsWith('.py');
  if (isPyA && isPyB) {
    return getQuestionNum(a) - getQuestionNum(b);
  }
  if (isPyA && !isPyB) return -1;
  if (!isPyA && isPyB) return 1;

  return a.localeCompare(b);
});

// Build items data
const items = [];
for (const file of fileList) {
  const fullPath = path.join(destRojiDir, file);
  const stat = fs.statSync(fullPath);
  const ext = path.extname(file).toLowerCase();

  const meta = topics[file] || {};
  let category = meta.category || 'other';
  if (!meta.category) {
    if (ext === '.py') category = 'nn';
    else if (ext === '.md' || ext === '.pdf') category = 'manuals';
    else if (ext === '.bat' || ext === '.txt' || ext === '.zip') category = 'config';
  }

  let content = null;
  // If text file under 150KB, read content for immediate in-browser viewing
  if (stat.size < 150 * 1024 && (ext === '.py' || ext === '.txt' || ext === '.md' || ext === '.bat')) {
    content = fs.readFileSync(fullPath, 'utf8');
  }

  const itemTitle = meta.title || file;
  const itemDesc = meta.desc || `Neural Networks Practical file: ${file}`;
  const itemQ = meta.q || '';
  const itemExpected = meta.expected || '';

  items.push({
    name: file,
    ext,
    size: stat.size,
    sizeFormatted: formatBytes(stat.size),
    category,
    q: itemQ,
    title: itemTitle,
    desc: itemDesc,
    expected: itemExpected,
    hasCode: !!content,
    code: content
  });
}

console.log(`Prepared metadata for ${items.length} files in roji directory.`);

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>Roji • Neural Networks Practical Lab | Salvin Sebastian</title>
  <meta name="description" content="Browse, preview, and download all 23 Neural Networks practical programs, PyTorch & TensorFlow implementations, CNN, RNN, GAN, Clustering, and PCA exam solutions.">
  <link rel="icon" type="image/x-icon" href="/icons/favicon.ico">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #090b10;
      --bg-card: rgba(18, 22, 34, 0.75);
      --bg-card-hover: rgba(28, 34, 52, 0.85);
      --bg-code: #0b0f19;
      --border: rgba(255, 255, 255, 0.08);
      --border-accent: rgba(56, 189, 248, 0.35);
      --text: #cbd5e1;
      --text-muted: #64748b;
      --text-heading: #f8fafc;
      --accent-cyan: #38bdf8;
      --accent-purple: #a855f7;
      --accent-blue: #3b82f6;
      --accent-emerald: #10b981;
      --accent-amber: #f59e0b;
      --accent-rose: #f43f5e;
      --gradient: linear-gradient(135deg, #38bdf8 0%, #a855f7 100%);
      --gradient-subtle: linear-gradient(135deg, rgba(56, 189, 248, 0.15) 0%, rgba(168, 85, 247, 0.15) 100%);
      --font-sans: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      --font-mono: 'Fira Code', ui-monospace, Consolas, monospace;
      --radius: 12px;
      --shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.5);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      background-color: var(--bg);
      color: var(--text);
      font-family: var(--font-sans);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      position: relative;
      overflow-x: hidden;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }

    /* Ambient background glow */
    body::before {
      content: '';
      position: fixed;
      top: -220px;
      left: 50%;
      transform: translateX(-50%);
      width: 900px;
      height: 650px;
      background: radial-gradient(circle, rgba(56, 189, 248, 0.14) 0%, rgba(168, 85, 247, 0.09) 45%, transparent 70%);
      pointer-events: none;
      z-index: 0;
    }

    a {
      color: var(--accent-cyan);
      text-decoration: none;
      transition: all 0.2s ease;
    }
    a:hover {
      color: #7dd3fc;
    }

    .container {
      width: 100%;
      max-width: 1220px;
      margin: 0 auto;
      padding: 0 24px;
      position: relative;
      z-index: 1;
    }

    /* HEADER */
    header.site-header {
      background: rgba(9, 11, 16, 0.85);
      backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 100;
      padding: 16px 0;
    }
    .nav-inner {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .breadcrumb-nav {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
      font-weight: 600;
    }
    .breadcrumb-nav .site-link {
      color: var(--text-heading);
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid var(--border);
    }
    .breadcrumb-nav .site-link:hover {
      background: rgba(255, 255, 255, 0.08);
      border-color: rgba(255, 255, 255, 0.2);
    }
    .breadcrumb-nav .sep {
      color: var(--text-muted);
    }
    .breadcrumb-nav .current-badge {
      color: var(--accent-cyan);
      background: rgba(56, 189, 248, 0.1);
      border: 1px solid var(--border-accent);
      padding: 6px 12px;
      border-radius: 8px;
      font-family: var(--font-mono);
      font-size: 13px;
    }
    .nav-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      font-size: 13px;
      font-weight: 600;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s ease;
      border: 1px solid transparent;
      font-family: var(--font-sans);
    }
    .btn-primary {
      background: var(--gradient);
      color: #0b0f19;
      font-weight: 700;
      box-shadow: 0 4px 14px rgba(56, 189, 248, 0.35);
    }
    .btn-primary:hover {
      opacity: 0.95;
      transform: translateY(-1px);
      box-shadow: 0 6px 20px rgba(56, 189, 248, 0.5);
      color: #000;
    }
    .btn-ghost {
      background: rgba(255, 255, 255, 0.04);
      color: var(--text);
      border-color: var(--border);
    }
    .btn-ghost:hover {
      background: rgba(255, 255, 255, 0.08);
      color: var(--text-heading);
      border-color: rgba(255, 255, 255, 0.2);
    }

    /* HERO */
    .hero-section {
      padding: 48px 0 32px;
      text-align: center;
    }
    .hero-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 14px;
      background: rgba(56, 189, 248, 0.1);
      border: 1px solid rgba(56, 189, 248, 0.3);
      color: var(--accent-cyan);
      border-radius: 30px;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      margin-bottom: 20px;
    }
    .hero-title {
      font-size: 42px;
      font-weight: 800;
      color: var(--text-heading);
      letter-spacing: -0.5px;
      margin-bottom: 12px;
      line-height: 1.2;
    }
    .hero-title span {
      background: var(--gradient);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .hero-desc {
      font-size: 16px;
      color: var(--text-muted);
      max-width: 760px;
      margin: 0 auto 32px;
    }
    .stats-row {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 16px;
      margin-bottom: 32px;
    }
    .stat-pill {
      background: var(--bg-card);
      border: 1px solid var(--border);
      padding: 10px 18px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .stat-pill strong {
      color: var(--accent-cyan);
      font-size: 18px;
      font-family: var(--font-mono);
    }
    .stat-pill span {
      font-size: 13px;
      color: var(--text-muted);
    }

    .hero-ctas {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 12px;
    }

    /* CONTROLS (SEARCH & TABS) */
    .controls-wrapper {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 18px 20px;
      margin-bottom: 24px;
      backdrop-filter: blur(12px);
    }
    .controls-top {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
    }
    .search-box {
      flex: 1;
      min-width: 280px;
      position: relative;
    }
    .search-box svg {
      position: absolute;
      left: 14px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-muted);
      pointer-events: none;
    }
    .search-input {
      width: 100%;
      padding: 12px 40px 12px 42px;
      background: rgba(0, 0, 0, 0.4);
      border: 1px solid var(--border);
      border-radius: 8px;
      color: var(--text-heading);
      font-size: 14px;
      font-family: var(--font-sans);
      outline: none;
      transition: all 0.2s ease;
    }
    .search-input:focus {
      border-color: var(--accent-cyan);
      box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.2);
    }
    .search-clear {
      position: absolute;
      right: 12px;
      top: 50%;
      transform: translateY(-50%);
      background: transparent;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      font-size: 14px;
      display: none;
    }
    .search-clear:hover {
      color: var(--text-heading);
    }
    .filter-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .tab-btn {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid var(--border);
      color: var(--text-muted);
      padding: 7px 14px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .tab-btn:hover {
      background: rgba(255, 255, 255, 0.08);
      color: var(--text-heading);
    }
    .tab-btn.active {
      background: rgba(56, 189, 248, 0.15);
      border-color: var(--accent-cyan);
      color: #38bdf8;
    }
    .controls-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13px;
      color: var(--text-muted);
      border-top: 1px solid var(--border);
      padding-top: 12px;
    }

    /* DIRECTORY TABLE */
    .table-container {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
      box-shadow: var(--shadow);
      margin-bottom: 60px;
    }
    table.file-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }
    thead th {
      background: rgba(0, 0, 0, 0.4);
      padding: 14px 18px;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--text-muted);
      border-bottom: 1px solid var(--border);
    }
    tbody tr {
      border-bottom: 1px solid var(--border);
      transition: background 0.15s ease;
    }
    tbody tr:last-child {
      border-bottom: none;
    }
    tbody tr:hover {
      background: var(--bg-card-hover);
    }
    td {
      padding: 14px 18px;
      font-size: 14px;
      vertical-align: middle;
    }
    .col-name {
      display: flex;
      align-items: center;
      gap: 12px;
      font-weight: 600;
    }
    .file-icon {
      font-size: 20px;
      width: 28px;
      height: 28px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 6px;
      flex-shrink: 0;
    }
    .file-link {
      color: var(--text-heading);
      font-family: var(--font-mono);
      font-size: 13px;
      cursor: pointer;
    }
    .file-link:hover {
      color: var(--accent-cyan);
    }
    .badge-tag {
      font-size: 10px;
      text-transform: uppercase;
      padding: 2px 6px;
      border-radius: 4px;
      font-weight: 700;
      letter-spacing: 0.5px;
    }
    .badge-q { background: rgba(56, 189, 248, 0.2); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.35); font-family: var(--font-mono); }
    .badge-py { background: rgba(56, 189, 248, 0.15); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.3); }
    .badge-zip { background: rgba(168, 85, 247, 0.15); color: #c084fc; border: 1px solid rgba(168, 85, 247, 0.3); }
    .badge-bat { background: rgba(245, 158, 11, 0.15); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.3); }
    .badge-doc { background: rgba(148, 163, 184, 0.15); color: #cbd5e1; border: 1px solid rgba(148, 163, 184, 0.3); }

    .col-desc {
      color: var(--text);
      max-width: 480px;
      font-size: 13.5px;
    }
    .col-title {
      font-weight: 600;
      color: var(--text-heading);
      margin-bottom: 2px;
    }
    .col-sub {
      color: var(--text-muted);
      font-size: 12.5px;
    }
    .col-size {
      color: var(--text-muted);
      font-family: var(--font-mono);
      font-size: 12.5px;
      white-space: nowrap;
    }
    .col-actions {
      text-align: right;
      white-space: nowrap;
    }
    .action-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 6px 10px;
      font-size: 12px;
      font-weight: 600;
      border-radius: 6px;
      border: 1px solid var(--border);
      background: rgba(255, 255, 255, 0.04);
      color: var(--text);
      cursor: pointer;
      transition: all 0.2s ease;
      margin-left: 6px;
    }
    .action-btn:hover {
      background: rgba(255, 255, 255, 0.1);
      color: var(--text-heading);
      border-color: rgba(255, 255, 255, 0.25);
    }
    .action-btn.copy:hover {
      border-color: var(--accent-cyan);
      color: #38bdf8;
    }
    .action-btn.download:hover {
      border-color: var(--accent-purple);
      color: #c084fc;
    }

    /* MODAL CODE / VIEWER */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.8);
      backdrop-filter: blur(8px);
      z-index: 1000;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .modal-backdrop.open {
      display: flex;
    }
    .modal-dialog {
      background: #0d111a;
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: var(--radius);
      width: 100%;
      max-width: 900px;
      max-height: 88vh;
      display: flex;
      flex-direction: column;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7);
      overflow: hidden;
      animation: modalIn 0.2s ease-out forwards;
    }
    @keyframes modalIn {
      from { transform: scale(0.96); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }
    .modal-header {
      padding: 16px 20px;
      background: #131826;
      border-bottom: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .modal-title-wrap {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .modal-filename {
      font-family: var(--font-mono);
      font-size: 15px;
      font-weight: 700;
      color: var(--text-heading);
    }
    .modal-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .modal-body {
      padding: 20px;
      overflow-y: auto;
      flex: 1;
    }
    pre.code-block {
      background: #090c13;
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 16px;
      color: #e2e8f0;
      font-family: var(--font-mono);
      font-size: 13px;
      line-height: 1.6;
      overflow-x: auto;
      white-space: pre;
    }

    /* TOAST */
    .toast {
      position: fixed;
      bottom: 24px;
      right: 24px;
      background: #1e293b;
      color: #f8fafc;
      padding: 12px 20px;
      border-radius: 8px;
      border: 1px solid var(--accent-cyan);
      box-shadow: 0 10px 25px rgba(0,0,0,0.5);
      font-size: 13px;
      font-weight: 600;
      z-index: 2000;
      opacity: 0;
      transform: translateY(10px);
      transition: all 0.25s ease;
      pointer-events: none;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .toast.show {
      opacity: 1;
      transform: translateY(0);
    }

    /* FOOTER */
    footer.site-footer {
      margin-top: auto;
      border-top: 1px solid var(--border);
      padding: 32px 0;
      background: rgba(9, 11, 16, 0.95);
      text-align: center;
      color: var(--text-muted);
      font-size: 13px;
    }

    @media (max-width: 768px) {
      .hero-title { font-size: 28px; }
      .col-desc { display: none; }
      thead th:nth-child(2) { display: none; }
      .nav-actions .btn-ghost { display: none; }
    }
  </style>
</head>
<body>

  <!-- HEADER -->
  <header class="site-header">
    <div class="container nav-inner">
      <div class="breadcrumb-nav">
        <a href="/" class="site-link">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
          Salvin Sebastian
        </a>
        <span class="sep">/</span>
        <span class="current-badge">📁 roji</span>
      </div>
      <div class="nav-actions">
        <a href="/roji/neural_networks_practical.zip" download class="btn btn-primary">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          Download ZIP
        </a>
      </div>
    </div>
  </header>

  <!-- MAIN -->
  <main class="container">
    <section class="hero-section">
      <div class="hero-badge">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
        BCA / MCA Syllabus • Neural Networks Practical
      </div>
      <h1 class="hero-title">Neural Networks <span>Lab Hub</span></h1>
      <p class="hero-desc">
        Complete collection of 23 practical programs, genuine PyTorch & TensorFlow implementations, expected outputs, CNN, RNN, GAN, and exam solutions.
      </p>

      <div class="stats-row">
        <div class="stat-pill">
          <strong>23</strong>
          <span>Python Practicals</span>
        </div>
        <div class="stat-pill">
          <strong>1 to 22</strong>
          <span>Syllabus Questions</span>
        </div>
        <div class="stat-pill">
          <strong>PyTorch & TF</strong>
          <span>Modern Deep Learning</span>
        </div>
        <div class="stat-pill">
          <strong>100%</strong>
          <span>Offline Ready</span>
        </div>
      </div>

      <div class="hero-ctas">
        <a href="/roji/neural_networks_practical.zip" download class="btn btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          Download All Code (ZIP)
        </a>
        <a href="https://github.com/Salvin-Sebastian/Salvin-Sebastian.github.io/tree/main/roji" target="_blank" rel="noopener noreferrer" class="btn btn-ghost">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
          View on GitHub
        </a>
      </div>
    </section>

    <!-- SEARCH & CONTROLS -->
    <div class="controls-wrapper">
      <div class="controls-top">
        <div class="search-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input type="text" id="searchInput" class="search-input" placeholder="Search by name, question #, topic (e.g. 'cnn', 'rnn', 'gan', 'xor', 'kmeans', '06')... [/]" autocomplete="off">
          <button id="searchClear" class="search-clear">✕</button>
        </div>
        <div class="filter-tabs">
          <button class="tab-btn active" data-cat="all">All</button>
          <button class="tab-btn" data-cat="nn">NN & PyTorch (01-09)</button>
          <button class="tab-btn" data-cat="cnn">CNN & Vision (10-17, 19)</button>
          <button class="tab-btn" data-cat="advanced">RNN, GAN & ML (18, 20-22)</button>
          <button class="tab-btn" data-cat="manuals">Documentation</button>
          <button class="tab-btn" data-cat="config">Setup & ZIP</button>
        </div>
      </div>
      <div class="controls-meta">
        <span id="resultCount">Showing ${items.length} files</span>
        <span>Click any row to preview or copy code</span>
      </div>
    </div>

    <!-- TABLE -->
    <div class="table-container">
      <table class="file-table">
        <thead>
          <tr>
            <th style="width: 32%;">File Name</th>
            <th style="width: 44%;">Topic / Description</th>
            <th style="width: 10%;">Size</th>
            <th style="width: 14%; text-align: right;">Actions</th>
          </tr>
        </thead>
        <tbody id="filesBody">
          <!-- Populated by JavaScript -->
        </tbody>
      </table>
    </div>
  </main>

  <!-- MODAL / VIEWER -->
  <div id="modalBackdrop" class="modal-backdrop">
    <div class="modal-dialog">
      <div class="modal-header">
        <div class="modal-title-wrap">
          <span id="modalIcon" class="file-icon">📄</span>
          <span id="modalFilename" class="modal-filename">filename.py</span>
          <span id="modalBadge" class="badge-tag badge-py">PY</span>
        </div>
        <div class="modal-actions">
          <button id="modalCopyBtn" class="action-btn copy">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
            Copy Code
          </button>
          <a id="modalDownloadBtn" href="#" download class="action-btn download">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download
          </a>
          <button id="modalCloseBtn" class="action-btn">✕</button>
        </div>
      </div>
      <div class="modal-body" id="modalBody">
        <!-- Rendered Code or Media -->
      </div>
    </div>
  </div>

  <!-- TOAST -->
  <div id="toast" class="toast">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
    <span id="toastMsg">Copied to clipboard</span>
  </div>

  <!-- FOOTER -->
  <footer class="site-footer">
    <div class="container">
      <p>
        Neural Networks Practical Lab Solutions • Maintained by <a href="/">Salvin Sebastian</a> • Hosted on GitHub Pages
      </p>
    </div>
  </footer>

  <!-- SCRIPT DATA & LOGIC -->
  <script>
    const fileData = ${JSON.stringify(items)};

    function getIcon(file) {
      if (file.name.endsWith('.pdf')) return '📕';
      if (file.name.endsWith('.zip')) return '📦';
      if (file.name.endsWith('.py')) return '🐍';
      if (file.name.endsWith('.md')) return '📝';
      if (file.name.endsWith('.bat')) return '⚙️';
      return '📄';
    }

    function getBadgeClass(ext) {
      if (ext === '.py') return 'badge-py';
      if (ext === '.pdf') return 'badge-pdf';
      if (ext === '.zip') return 'badge-zip';
      if (ext === '.bat') return 'badge-bat';
      return 'badge-doc';
    }

    let currentFilter = 'all';
    let searchQuery = '';

    const filesBody = document.getElementById('filesBody');
    const searchInput = document.getElementById('searchInput');
    const searchClear = document.getElementById('searchClear');
    const resultCount = document.getElementById('resultCount');
    const modalBackdrop = document.getElementById('modalBackdrop');
    const modalFilename = document.getElementById('modalFilename');
    const modalBadge = document.getElementById('modalBadge');
    const modalIcon = document.getElementById('modalIcon');
    const modalBody = document.getElementById('modalBody');
    const modalCopyBtn = document.getElementById('modalCopyBtn');
    const modalDownloadBtn = document.getElementById('modalDownloadBtn');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toastMsg');

    let currentModalFile = null;

    function showToast(text) {
      toastMsg.innerText = text;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 2500);
    }

    function copyToClipboard(text, label) {
      navigator.clipboard.writeText(text).then(() => {
        showToast('Copied ' + (label || 'content') + ' to clipboard!');
      }).catch(() => {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast('Copied ' + (label || 'content') + ' to clipboard!');
      });
    }

    function renderTable() {
      const q = searchQuery.toLowerCase().trim();
      const filtered = fileData.filter(item => {
        const matchesCategory = currentFilter === 'all' || item.category === currentFilter;
        const matchesQuery = !q ||
          item.name.toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          item.desc.toLowerCase().includes(q) ||
          (item.q && ('q' + item.q).toLowerCase().includes(q)) ||
          (item.q && item.q.toLowerCase().includes(q));
        return matchesCategory && matchesQuery;
      });

      resultCount.innerText = 'Showing ' + filtered.length + ' of ' + fileData.length + ' files';

      if (filtered.length === 0) {
        filesBody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding: 40px; color: var(--text-muted);">No matching files found. Try a different search term.</td></tr>';
        return;
      }

      filesBody.innerHTML = filtered.map(item => {
        const icon = getIcon(item);
        const badge = getBadgeClass(item.ext);
        const extName = item.ext.replace('.', '').toUpperCase() || 'FILE';

        return \`
          <tr data-file="\${item.name}">
            <td>
              <div class="col-name">
                <span class="file-icon">\${icon}</span>
                <span class="file-link" onclick="openFileViewer('\${item.name}')">\${item.name}</span>
                \${item.q ? \`<span class="badge-tag badge-q">Q\${item.q}</span>\` : ''}
                <span class="badge-tag \${badge}">\${extName}</span>
              </div>
            </td>
            <td>
              <div class="col-desc">
                <div class="col-title">\${item.title}</div>
                <div class="col-sub">\${item.desc}</div>
              </div>
            </td>
            <td>
              <div class="col-size">\${item.sizeFormatted}</div>
            </td>
            <td class="col-actions">
              <button class="action-btn" onclick="openFileViewer('\${item.name}')" title="Preview file">
                👁️ View
              </button>
              \${item.hasCode ? \`
                <button class="action-btn copy" onclick="copyFileCode('\${item.name}')" title="Copy code">
                  📋 Copy
                </button>
              \` : ''}
              <a href="/roji/\${item.name}" download class="action-btn download" title="Download raw file">
                ⬇️ Download
              </a>
            </td>
          </tr>
        \`;
      }).join('');
    }

    function openFileViewer(fileName) {
      const file = fileData.find(f => f.name === fileName);
      if (!file) return;

      currentModalFile = file;
      modalFilename.innerText = file.name;
      modalIcon.innerText = getIcon(file);
      modalBadge.className = 'badge-tag ' + getBadgeClass(file.ext);
      modalBadge.innerText = file.q ? ('Q' + file.q + ' • ' + file.ext.replace('.', '').toUpperCase()) : file.ext.replace('.', '').toUpperCase();
      modalDownloadBtn.href = '/roji/' + file.name;

      if (file.hasCode && file.code) {
        modalCopyBtn.style.display = 'inline-flex';
        modalBody.innerHTML =
          '<div style="margin-bottom: 14px;">' +
            '<h3 style="color:#f8fafc; font-size:16px; margin-bottom:4px;">' + file.title + '</h3>' +
            '<p style="color:#94a3b8; font-size:13px;">' + file.desc + '</p>' +
            (file.expected ? '<p style="color:#38bdf8; font-size:12px; margin-top:4px;"><strong>Expected Output:</strong> ' + file.expected + '</p>' : '') +
          '</div>' +
          '<pre class="code-block"><code>' + escapeHtml(file.code) + '</code></pre>';
      } else if (file.ext === '.zip') {
        modalCopyBtn.style.display = 'none';
        modalBody.innerHTML = '<div style="text-align:center; padding: 40px;">' +
          '<h3 style="color:#f8fafc; margin-bottom:12px;">All-in-One Neural Networks ZIP Bundle (' + file.sizeFormatted + ')</h3>' +
          '<p style="color:#94a3b8; margin-bottom: 24px;">Contains all 23 practical Python programs, setup.bat, and requirements.txt.</p>' +
          '<a href="/roji/' + file.name + '" download class="btn btn-primary">Download Complete ZIP Archive</a>' +
          '</div>';
      } else {
        modalCopyBtn.style.display = 'none';
        modalBody.innerHTML = '<div style="text-align:center; padding: 40px;"><p style="color:#94a3b8;">Binary file. Please use the download button above.</p></div>';
      }

      modalBackdrop.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      modalBackdrop.classList.remove('open');
      document.body.style.overflow = 'auto';
      currentModalFile = null;
    }

    function copyFileCode(fileName) {
      const file = fileData.find(f => f.name === fileName);
      if (file && file.code) {
        copyToClipboard(file.code, file.name);
      }
    }

    function escapeHtml(text) {
      return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }

    // Event Listeners
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      searchClear.style.display = searchQuery ? 'block' : 'none';
      renderTable();
    });

    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      searchQuery = '';
      searchClear.style.display = 'none';
      renderTable();
      searchInput.focus();
    });

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.cat;
        renderTable();
      });
    });

    modalCloseBtn.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });

    modalCopyBtn.addEventListener('click', () => {
      if (currentModalFile && currentModalFile.code) {
        copyToClipboard(currentModalFile.code, currentModalFile.name);
      }
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
      if (e.key === '/' && document.activeElement !== searchInput) {
        e.preventDefault();
        searchInput.focus();
      }
    });

    // Initial render
    renderTable();
  </script>
</body>
</html>
`;

fs.writeFileSync(path.join(destRojiDir, 'index.html'), html, 'utf8');
console.log('Successfully generated public/roji/index.html');
