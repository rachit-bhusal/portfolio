import { contactAddress } from './contact-address.mjs'

export const profile = {
  name: 'Rachit Bhusal',
  role: 'Software Engineer & AI Researcher',
  location: 'Russellville, Arkansas',
  email: contactAddress,
  linkedin: 'https://www.linkedin.com/in/rachit-bhusal/',
  github: 'https://github.com/rachit-bhusal',
  intro:
    'I grew up in Nepal. My first software work turned school lessons into activities children could see, hear and interact with. Today, at Arkansas Tech University, I work on computer vision with Dr. Robin Ghosh. I’m interested in what happens between taking a photo on a phone and making a decision from it.',
}
export const jobs = [
  [
    'Arkansas Tech University',
    'Graduate Research Assistant',
    'Jan 2026 – present',
    'I work with Dr. Robin Ghosh on computer vision for aquaculture. I help prepare image datasets, evaluate classifiers and connect the models to AquaScan’s Flutter client and retrieval assistant.',
    'Flutter · Python · ONNX Runtime · FastAPI',
  ],
  [
    'Office of Research and Sponsored Programs',
    'Graduate Research Assistant · Arkansas Tech University',
    'Sep 2025 – Jan 2026',
    'I helped the director prepare and review grant proposals, organized submission materials and tracked compliance documentation for sponsored research.',
    'Grant administration · Research coordination',
  ],
  [
    'Omnicom Media Group / Resolution Digital',
    'Frontend Developer',
    'Feb 2024 – Sep 2025',
    'I worked with designers and engineers on sites for H&R Block, Bingo Industries, Clean Energy Council Australia and Torrens University. I integrated third-party APIs and led conversion experiments for Torrens University.',
    'VWO · Web APIs',
  ],
  [
    'OLE Nepal',
    'Software Developer',
    'Aug – Dec 2023',
    'I turned storyboards into interactive E-Paath lessons for grades 1–3. I built the screens and connected sound, animation and asset loading.',
    'JavaScript · SoundJS · PreloadJS · Handlebars · jQuery',
  ],
  [
    'MeroSiksha / Level 9 Technologies',
    'Frontend Developer',
    'Aug 2021 – Aug 2022',
    'I built reusable learning components, connected them to REST endpoints and tested student workflows end to end.',
    'Next.js · TypeScript · Tailwind CSS · Cypress',
  ],
  [
    'YoungInnovations',
    'Software Engineer',
    'Nepal',
    'I also worked as a software engineer at YoungInnovations in Nepal.',
    '',
  ],
] as const
export const education = [
  [
    'Arkansas Tech University',
    'MS in Information Technology',
    'Russellville, Arkansas · Fall 2025 – present',
    'Graduate research in computer vision, machine learning and aquaculture. I serve as Vice President of the Graduate Student Council, where I help plan academic and social events.',
  ],
  [
    'London Metropolitan University',
    'BSc (Honours) in Computing',
    'Graduated October 2022',
    'I earned my degree through Islington College in Kathmandu, Nepal.',
  ],
  [
    'Islington College',
    'Computing · London Metropolitan University',
    'Kathmandu, Nepal',
    'My final-year work explored sentiment analysis of product reviews using React, Node.js and MySQL.',
  ],
] as const
export const skills = {
  Languages: 'Python, JavaScript, TypeScript, SQL, Dart',
  Interfaces: 'React, Next.js, Tailwind CSS, HTML5, CSS, Flutter, Cypress',
  Services: 'FastAPI, REST APIs, Node.js, Express, AWS',
  'AI & vision':
    'Deep learning, CNN, ANN, SNN, NLP, LLMs, RAG, YOLO, SAM 3, TensorFlow, PyTorch, OpenCV, scikit-learn, ONNX Runtime',
  Data: 'Oracle Database, Database administration, GoldenGate, MySQL, FAISS',
  Tools: 'Git, GitHub, VS Code, Google Colab, Jupyter, LaTeX, Overleaf',
}
export type Study = {
  slug: string
  name: string
  title: string
  status: string
  authors?: string
  abstract: string
  method: string
  role: string
  result?: string
  tools: string
  doi?: string
  url?: string
  pdf?: string
  year?: number
}
export const studies: Study[] = [
  {
    slug: 'aquascan',
    name: 'AquaScan',
    title:
      'AquaScan: An Integrated Mobile Platform for Freshwater Fish Disease Classification and Retrieval-Augmented LLM Assistance',
    status: 'Published & presented · IEEE UEMCON 2026',
    year: 2026,
    doi: '10.1109/UEMCON70256.2026.11775526',
    authors:
      'Rachit Bhusal, Robin Ghosh, Shaira Wajiha, Abdus Salam Siddique, Yathish Ramena, Kamal Gosh',
    abstract:
      'Can a fish farmer get useful context from a phone photo? AquaScan checks that a fish is visible, ranks seven categories and retrieves relevant information to explain a preliminary prediction.',
    method:
      'A Flutter client sends a photograph to FastAPI. A MobileNetV2 classifier runs through ONNX Runtime. Sentence Transformers and FAISS retrieve passages for a local language model running on llama.cpp.',
    role: 'First author and presenter. I worked on model integration, dataset preparation, evaluation and the mobile classification workflow with Dr. Robin Ghosh.',
    result:
      '2,444 labeled images and 700 held-out test images. The model reached 81.3% top-1 accuracy, 95.1% top-3 accuracy and 0.81 macro-F1.',
    tools: 'Flutter · FastAPI · MobileNetV2 · ONNX Runtime · RAG · FAISS',
  },
  {
    slug: 'shrimp-counting',
    name: 'Shrimp counting & sizing',
    title:
      'Text-Prompted Water Isolation and YOLOv11 Instance Segmentation for Shrimp Detection and Pixel-Based Length Estimation',
    authors:
      'Kesava Manikanta Chirumamilla, Robin Ghosh, Abdus Salam Siddique, Rachit Bhusal, Nitish Kumar Sankurabhukta, Yathish Ramena, Ayushma Sharma',
    year: 2026,
    doi: '10.1109/UEMCON70256.2026.11775546',
    status: 'Published · IEEE UEMCON 2026',
    abstract:
      'The edges of a bowl and reflections can confuse a counting model. We tested whether restricting the image to water improves counts of young shrimp.',
    method:
      'SAM 3 isolates water. YOLO11x segments individual shrimp. Each accepted mask contributes one count, and an ellipse fitted to its outline gives a length in pixels.',
    role: 'Co-author on the collaborative counting and measurement study. I investigated measurement reliability in a follow-up study.',
    result:
      '707 source images, 2,051 after augmentation and 154 test images. Precision was 98.3%, recall 89.8% and F1 93.9%. Water gating reduced mean absolute counting error from 13.0 to 3.8 shrimp per image on this split.',
    tools: 'SAM 3 · YOLO11x-seg · OpenCV · Ellipse fitting',
  },
  {
    slug: 'snn-compression',
    name: 'Brain-inspired compression',
    title:
      'Bio-Inspired Spiking Autoencoders for Rate–Distortion-Trained Wearable Signal Compression: A Serialized Bitstream and Energy Evaluation',
    authors: 'Anisha Sharma, Shruti Bhandari, Rachit Bhusal, Batuhan Asiroglu, Linru Hong, Tolga Ensari',
    status: 'Manuscript · Biomimetics',
    abstract:
      'Sparse neural activity can reduce computation. But how much energy does it take to transmit the compressed signal? We studied that trade-off for wearable accelerometers.',
    method:
      'We trained spiking autoencoders to balance reconstruction error and code length. We counted actual bytes on WISDM data from held-out participants and compared convolutional and discrete cosine transform codecs.',
    role: 'I implemented the research software and contributed to study design, methodology, validation and formal analysis.',
    result:
      'The spiking codec reduced bit rate by 35% against the pooled-input baseline. At matched signal quality it used 53.5% more bits than the CNN. DCT gave the best compression.',
    tools: 'Spiking neural networks · Neuromorphic computing · Signal processing',
  },
  {
    slug: 'measurement-bias',
    name: 'Shrimp measurement bias',
    title:
      'Orientation-Dependent Measurement Bias and Reliability Assessment of Water-Gated YOLO11 for Shrimp Counting and Length Estimation',
    authors: 'Rachit Bhusal',
    status: 'Research manuscript · 2026',
    abstract:
      'Even a perfect mask can produce a biased length estimate when a phone photo is stretched to a square. I tested the effect of orientation and image resizing.',
    role: 'Sole author. I designed the simulation, audited image provenance and compared three length estimators.',
    method:
      'I simulated 10,000 ellipses per condition and tested how restoring each axis independently affected the measurements.',
    result:
      'For 4:3 images, a single scale factor produced a +13.7% median signed error for ellipse fitting. Separate coordinate recovery yielded a 3.2% median absolute error. All 217 distinct files in the audit came from one capture session.',
    tools: 'Computer vision · Simulation · Geometric analysis',
  },
  {
    slug: 'water-gating',
    name: 'Reliable water gating',
    title:
      'Reliability-Aware Water-Gated Instance Segmentation for Shrimp Counting and Length Estimation: A Session-Independent Evaluation Framework',
    authors: 'Rachit Bhusal',
    status: 'Research proposal',
    abstract:
      'A water mask can erase real shrimp. I’m investigating when the system should trust that mask and when it should use the full photograph.',
    method:
      'Compare masks across four views, then choose hard gating, soft gating or full-image inference. Evaluate on separate capture sessions to reduce leakage.',
    role: 'I designed the proposed evaluation framework as part of my shrimp research.',
    result:
      'Independent-session evaluation is pending. The original counting results belong to the collaborative study.',
    tools: 'SAM 3 · YOLO11x-seg · Instance segmentation',
  },
  {
    slug: 'pixelforensics',
    name: 'PixelForensics',
    title:
      'PixelForensics: Detecting Invisible Image Manipulations Through Local Physical-Consistency Analysis',
    status: 'Ongoing research',
    abstract:
      'A convincing image edit can still leave a local mismatch in noise or compression. I’m exploring how to locate those inconsistencies and show which signals support each decision.',
    method:
      'Compare neighboring regions using noise, frequency, compression, edges and illumination. Combine the evidence in a localization heatmap.',
    role: 'I’m developing the analysis approach and designing a custom dataset for controlled edits.',
    tools: 'Digital image forensics · Computer vision · Frequency analysis',
  },
]
