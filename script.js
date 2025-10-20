/**
 * Client-Side Image Compressor and Format Converter - FINAL WORKING VERSION
 * Dual Mode: Single Image + Multiple Settings OR Multiple Images + Same Settings
 */

let imageOptimizer = null;

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 DOM loaded, initializing Image Optimizer...');
    try {
        imageOptimizer = new ImageOptimizer();
        console.log('✅ Image Optimizer initialized successfully');
    } catch (error) {
        console.error('❌ Failed to initialize Image Optimizer:', error);
    }
});

class ImageOptimizer {
    constructor() {
        console.log('🔧 ImageOptimizer constructor called');
        
        this.images = [];
        this.processedImages = [];
        this.currentTheme = localStorage.getItem('theme') || 'light';
        this.currentMode = 'single';
        this.isProcessing = false;
        
        // Preset configurations
        this.presets = {
            'high-quality': { quality: 0.9, format: 'webp', maxWidth: null, name: 'High Quality' },
            'balanced': { quality: 0.8, format: 'webp', maxWidth: 1920, name: 'Balanced' },
            'web-optimized': { quality: 0.7, format: 'webp', maxWidth: 1280, name: 'Web Optimized' },
            'thumbnail': { quality: 0.6, format: 'jpeg', maxWidth: 400, name: 'Thumbnail' }
        };
        
        if (!this.initializeElements()) {
            console.error('❌ Failed to initialize DOM elements');
            return;
        }
        
        this.bindEvents();
        this.initializeTheme();
        this.initializeIndexedDB();
        this.updateModeUI();
        
        console.log('✅ ImageOptimizer initialized successfully');
    }

    /**
     * Initialize DOM elements
     */
    initializeElements() {
        console.log('🔍 Initializing DOM elements...');
        
        try {
            // Mode elements
            this.modeRadios = document.querySelectorAll('input[name="optimization-mode"]');
            this.settingsPresets = document.getElementById('settings-presets');
            this.batchSettings = document.getElementById('batch-settings');
            this.presetCheckboxes = document.querySelectorAll('.preset-checkbox');
            
            // Upload elements
            this.uploadDropzone = document.getElementById('upload-dropzone');
            this.fileInput = document.getElementById('file-input');
            this.uploadTitle = document.getElementById('upload-title');
            this.uploadText = document.getElementById('upload-text');
            
            // Sections
            this.uploadSection = document.getElementById('upload-section');
            this.filtersSection = document.getElementById('filters-section');
            this.resultsSection = document.getElementById('results-section');
            this.progressSection = document.getElementById('progress-section');
            
            // Controls
            this.qualitySlider = document.getElementById('quality-slider');
            this.qualityValue = document.getElementById('quality-value');
            this.formatSelect = document.getElementById('format-select');
            this.sizeSelect = document.getElementById('size-select');
            this.processBtn = document.getElementById('process-btn');
            this.processText = document.getElementById('process-text');
            this.downloadAllBtn = document.getElementById('download-all-btn');
            this.clearAllBtn = document.getElementById('clear-all-btn');
            this.themeToggle = document.getElementById('theme-toggle');
            
            // Results
            this.cardGrid = document.getElementById('card-grid');
            this.progressFill = document.getElementById('progress-fill');
            this.progressText = document.getElementById('progress-text');
            
            // Debug: Log element status
            console.log('📊 Elements found:', {
                presetCheckboxes: this.presetCheckboxes?.length || 0,
                processBtn: !!this.processBtn,
                cardGrid: !!this.cardGrid,
                settingsPresets: !!this.settingsPresets
            });
            
            return true;
            
        } catch (error) {
            console.error('❌ Error in initializeElements:', error);
            return false;
        }
    }

    /**
     * Bind event listeners - FIXED FOR PRESET CHECKBOXES
     */
    bindEvents() {
        console.log('🔗 Binding event listeners...');
        
        try {
            // Mode selection
            if (this.modeRadios) {
                this.modeRadios.forEach(radio => {
                    radio.addEventListener('change', (e) => {
                        this.currentMode = e.target.value;
                        console.log('📋 Mode changed to:', this.currentMode);
                        this.updateModeUI();
                        this.resetApp();
                    });
                });
            }
            
            // FIXED: Preset checkboxes - Critical Fix!
            if (this.presetCheckboxes && this.presetCheckboxes.length > 0) {
                console.log('✅ Binding preset checkboxes:', this.presetCheckboxes.length);
                this.presetCheckboxes.forEach(checkbox => {
                    checkbox.addEventListener('change', (e) => {
                        console.log(`📋 Preset ${e.target.dataset.preset} changed to:`, e.target.checked);
                        this.updateProcessButtonState();
                    });
                });
            } else {
                console.log('⚠️ No preset checkboxes found!');
            }
            
            // File upload
            if (this.fileInput) {
                this.fileInput.addEventListener('change', (e) => {
                    console.log('📁 File input changed, files:', e.target.files.length);
                    this.handleFileSelect(e);
                });
            }
            
            // Drag and drop
            if (this.uploadDropzone) {
                this.uploadDropzone.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.uploadDropzone.classList.add('dragover');
                });
                
                this.uploadDropzone.addEventListener('dragleave', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.uploadDropzone.classList.remove('dragover');
                });
                
                this.uploadDropzone.addEventListener('drop', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.uploadDropzone.classList.remove('dragover');
                    this.handleDrop(e);
                });
            }
            
            // Controls
            if (this.qualitySlider) {
                this.qualitySlider.addEventListener('input', (e) => this.updateQualityValue(e));
            }
            
            if (this.processBtn) {
                this.processBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('🚀 Process button clicked');
                    if (!this.isProcessing) {
                        this.processImages();
                    }
                });
            }
            
            if (this.downloadAllBtn) {
                this.downloadAllBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.downloadAll();
                });
            }
            
            if (this.clearAllBtn) {
                this.clearAllBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.clearAll();
                });
            }
            
            if (this.themeToggle) {
                this.themeToggle.addEventListener('click', () => this.toggleTheme());
            }
            
            console.log('✅ Event listeners bound successfully');
        } catch (error) {
            console.error('❌ Error binding event listeners:', error);
        }
    }

    /**
     * NEW: Update process button state based on mode and selections
     */
    updateProcessButtonState() {
        if (!this.processBtn) return;
        
        const hasImages = this.images.length > 0;
        let canProcess = false;
        
        if (this.currentMode === 'single') {
            // In single mode, need at least one image and one preset selected
            const selectedPresets = this.getSelectedPresets();
            canProcess = hasImages && selectedPresets.length > 0;
            console.log('🔍 Single mode check:', { hasImages, selectedPresets: selectedPresets.length, canProcess });
        } else {
            // In batch mode, just need images
            canProcess = hasImages;
        }
        
        this.processBtn.disabled = !canProcess;
        console.log('🔓 Process button state:', canProcess ? 'enabled' : 'disabled');
    }

    /**
     * NEW: Get selected presets
     */
    getSelectedPresets() {
        if (!this.presetCheckboxes) {
            console.log('⚠️ No preset checkboxes available');
            return [];
        }
        
        const selected = Array.from(this.presetCheckboxes)
            .filter(checkbox => checkbox.checked)
            .map(checkbox => checkbox.dataset.preset);
            
        console.log('📋 Selected presets:', selected);
        return selected;
    }

    /**
     * Initialize IndexedDB
     */
    async initializeIndexedDB() {
        try {
            this.db = await this.openDatabase();
            console.log('💾 IndexedDB initialized successfully');
        } catch (error) {
            console.warn('⚠️ IndexedDB not available:', error);
        }
    }

    openDatabase() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('ImageOptimizerDB', 1);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains('processedImages')) {
                    const store = db.createObjectStore('processedImages', { keyPath: 'id' });
                    store.createIndex('timestamp', 'timestamp', { unique: false });
                }
            };
        });
    }

    /**
     * Update UI based on selected mode
     */
    /**
     * Update UI based on selected mode - FIXED VERSION
     */
    updateModeUI() {
        console.log('🎨 Updating UI for mode:', this.currentMode);
        
        if (this.currentMode === 'single') {
            // Single image mode
            if (this.fileInput) this.fileInput.removeAttribute('multiple');
            if (this.uploadTitle) this.uploadTitle.textContent = 'Upload Image';
            if (this.uploadText) this.uploadText.textContent = 'Drop image here or click to select';
            
            // FIXED: Update both processText span AND button textContent
            if (this.processText) this.processText.textContent = 'Compare Settings';
            if (this.processBtn && !this.processBtn.disabled) {
                this.processBtn.querySelector('span').textContent = 'Compare Settings';
            }
            
            // Show presets, hide batch settings
            if (this.settingsPresets) this.settingsPresets.style.display = 'block';
            if (this.batchSettings) this.batchSettings.style.display = 'none';
            
        } else {
            // Batch mode
            if (this.fileInput) this.fileInput.setAttribute('multiple', '');
            if (this.uploadTitle) this.uploadTitle.textContent = 'Upload Images';
            if (this.uploadText) this.uploadText.textContent = 'Drop images here or click to select';
            
            // FIXED: Update both processText span AND button textContent
            if (this.processText) this.processText.textContent = 'Optimize Images';
            if (this.processBtn && !this.processBtn.disabled) {
                this.processBtn.querySelector('span').textContent = 'Optimize Images';
            }
            
            // Show batch settings, hide presets
            if (this.settingsPresets) this.settingsPresets.style.display = 'none';
            if (this.batchSettings) this.batchSettings.style.display = 'block';
        }
        
        // Update button state after UI change
        this.updateProcessButtonState();
    }


    /**
     * Theme methods
     */
    initializeTheme() {
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        this.updateThemeIcon();
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        localStorage.setItem('theme', this.currentTheme);
        this.updateThemeIcon();
        
        this.themeToggle.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.themeToggle.style.transform = 'scale(1)';
        }, 100);
    }

    updateThemeIcon() {
        const icon = this.themeToggle?.querySelector('.icon__feathericons');
        if (!icon) return;
        
        if (this.currentTheme === 'dark') {
            icon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
        } else {
            icon.innerHTML = `
                <circle cx="12" cy="12" r="5"></circle>
                <line x1="12" y1="1" x2="12" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="23"></line>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                <line x1="1" y1="12" x2="3" y2="12"></line>
                <line x1="21" y1="12" x2="23" y2="12"></line>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            `;
        }
    }

    updateQualityValue(event) {
        const value = Math.round(event.target.value * 100);
        if (this.qualityValue) {
            this.qualityValue.textContent = `${value}%`;
        }
    }

    /**
     * File handling
     */
    handleFileSelect(event) {
        console.log('📂 File selection in mode:', this.currentMode);
        console.log('Files selected:', event.target.files.length);
        
        const files = Array.from(event.target.files);
        
        if (this.currentMode === 'single' && files.length > 1) {
            this.showError('Single image mode: Please select only one image.');
            event.target.value = '';
            return;
        }
        
        if (files.length > 0) {
            this.loadImages(files);
        }
        
        event.target.value = '';
    }

    handleDrop(event) {
        const files = Array.from(event.dataTransfer.files);
        
        if (this.currentMode === 'single' && files.length > 1) {
            this.showError('Single image mode: Please drop only one image.');
            return;
        }
        
        if (files.length > 0) {
            this.loadImages(files);
        }
    }

    /**
     * Load images - FIXED TO UPDATE BUTTON STATE
     */
    async loadImages(files) {
        console.log('📥 Loading images in mode:', this.currentMode);
        
        const imageFiles = files.filter(file => {
            const isImage = file.type.startsWith('image/');
            const supportedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
            const isSupported = supportedTypes.some(type => file.type === type);
            return isImage && isSupported;
        });
        
        if (imageFiles.length === 0) {
            this.showError('No supported image files found. Please select JPEG, PNG, or WebP files.');
            return;
        }
        
        try {
            this.showProgress('Loading images...', 0);
            
            // In single mode, clear previous images
            if (this.currentMode === 'single') {
                this.images = [];
                this.processedImages = [];
                if (this.cardGrid) this.cardGrid.innerHTML = '';
            }
            
            let loadedCount = 0;
            
            for (let i = 0; i < imageFiles.length; i++) {
                const file = imageFiles[i];
                
                // Check for duplicates in batch mode
                if (this.currentMode === 'batch') {
                    const isDuplicate = this.images.some(img => 
                        img.name === file.name && img.originalSize === file.size
                    );
                    if (isDuplicate) {
                        console.log(`⏭️ Skipping duplicate: ${file.name}`);
                        continue;
                    }
                }
                
                try {
                    const imageData = await this.createImageData(file);
                    this.images.push(imageData);
                    loadedCount++;
                    console.log(`✅ Image loaded: ${imageData.name}`);
                } catch (error) {
                    console.error(`❌ Failed to load image: ${file.name}`, error);
                }
                
                this.updateProgress(((i + 1) / imageFiles.length) * 100);
            }
            
            this.hideProgress();
            
            if (loadedCount === 0) {
                this.showError('Failed to load any images.');
                return;
            }
            
            console.log(`✅ Successfully loaded ${loadedCount} images. Total: ${this.images.length}`);
            
            this.showFiltersSection();
            this.updateProcessButtonState(); // FIXED: Update button state after loading
            
        } catch (error) {
            console.error('❌ Error loading images:', error);
            this.showError('Failed to load images. Please try again.');
            this.hideProgress();
        }
    }

    /**
     * Create image data from file
     */
    createImageData(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            const img = new Image();
            
            const timeout = setTimeout(() => {
                reject(new Error(`Timeout loading ${file.name}`));
            }, 10000);
            
            reader.onload = (e) => {
                img.onload = () => {
                    clearTimeout(timeout);
                    resolve({
                        id: Date.now() + Math.random(),
                        file: file,
                        name: file.name,
                        originalSize: file.size,
                        width: img.width,
                        height: img.height,
                        dataUrl: e.target.result,
                        processed: false
                    });
                };
                
                img.onerror = (error) => {
                    clearTimeout(timeout);
                    reject(new Error(`Invalid image file: ${file.name}`));
                };
                
                img.src = e.target.result;
            };
            
            reader.onerror = (error) => {
                clearTimeout(timeout);
                reject(new Error(`Failed to read file: ${file.name}`));
            };
            
            reader.readAsDataURL(file);
        });
    }

    /**
     * Process images - FIXED VERSION
     */
    /**
     * Process images - ENSURE CORRECT BUTTON TEXT AFTER PROCESSING
     */
    async processImages() {
        console.log('🔄 === PROCESS IMAGES START ===');
        // ... existing code ...
        
        try {
            if (this.currentMode === 'single') {
                console.log('🔄 Processing in single image mode');
                await this.processSingleImageMode();
            } else {
                console.log('🔄 Processing in batch mode');
                await this.processBatchMode();
            }
            
            this.displayResults();
            this.enableDownloadButton();
            
        } catch (error) {
            console.error('❌ Error processing images:', error);
            this.showError('Failed to process images: ' + error.message);
        } finally {
            this.isProcessing = false;
            this.processBtn.disabled = false;
            
            // FIXED: Set correct button text based on current mode
            const correctText = this.currentMode === 'single' ? 'Compare Settings' : 'Optimize Images';
            if (this.processBtn.querySelector('span')) {
                this.processBtn.querySelector('span').textContent = correctText;
            } else {
                this.processBtn.textContent = correctText;
            }
            
            this.hideProgress();
        }
    }

    /**
     * Process single image with multiple settings - COMPLETELY FIXED
     */
    async processSingleImageMode() {
        const sourceImage = this.images[0];
        const selectedPresets = this.getSelectedPresets();
        
        if (selectedPresets.length === 0) {
            throw new Error('Please select at least one preset to compare.');
        }
        
        console.log('📋 Processing with selected presets:', selectedPresets);
        
        this.showProgress('Processing with different settings...', 0);
        this.processedImages = []; // Clear previous results
        
        for (let i = 0; i < selectedPresets.length; i++) {
            const presetKey = selectedPresets[i];
            const preset = this.presets[presetKey];
            
            console.log(`🔄 Processing with preset: ${preset.name}`);
            
            const processed = await this.compressImage(
                sourceImage, 
                preset.quality, 
                preset.format, 
                preset.maxWidth
            );
            
            // Add preset info to processed image
            processed.presetName = preset.name;
            processed.presetKey = presetKey;
            
            this.processedImages.push(processed);
            
            // Store in IndexedDB
            try {
                await this.storeProcessedImage(processed);
            } catch (error) {
                console.warn('Failed to store processed image:', error);
            }
            
            this.updateProgress(((i + 1) / selectedPresets.length) * 100);
            
            if (i < selectedPresets.length - 1) {
                await new Promise(resolve => setTimeout(resolve, 100));
            }
        }
        
        console.log(`✅ Single image mode: processed with ${selectedPresets.length} different settings`);
    }

    /**
     * Process multiple images with same settings
     */
    async processBatchMode() {
        const quality = this.qualitySlider ? parseFloat(this.qualitySlider.value) : 0.8;
        const format = this.formatSelect ? this.formatSelect.value : 'webp';
        const maxWidth = this.sizeSelect && this.sizeSelect.value === 'original' ? null : 
                        (this.sizeSelect ? parseInt(this.sizeSelect.value) : null);
        
        const unprocessedImages = this.images.filter(img => {
            return !this.processedImages.some(processed => 
                processed.name === img.name && processed.originalSize === img.originalSize
            );
        });
        
        if (unprocessedImages.length === 0) {
            throw new Error('All images have already been processed.');
        }
        
        this.showProgress('Processing images...', 0);
        
        for (let i = 0; i < unprocessedImages.length; i++) {
            const image = unprocessedImages[i];
            console.log(`🔄 Processing image ${i + 1}/${unprocessedImages.length}: ${image.name}`);
            
            const processed = await this.compressImage(image, quality, format, maxWidth);
            this.processedImages.push(processed);
            
            try {
                await this.storeProcessedImage(processed);
            } catch (error) {
                console.warn('Failed to store processed image:', error);
            }
            
            this.updateProgress(((i + 1) / unprocessedImages.length) * 100);
            
            if (i < unprocessedImages.length - 1) {
                await new Promise(resolve => setTimeout(resolve, 50));
            }
        }
        
        console.log(`✅ Batch mode: processed ${unprocessedImages.length} images`);
    }

    /**
     * Compress single image
     */
    compressImage(imageData, quality, format, maxWidth) {
        return new Promise((resolve, reject) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            
            img.onload = () => {
                try {
                    let { width, height } = this.calculateDimensions(
                        img.width, img.height, maxWidth
                    );
                    
                    canvas.width = width;
                    canvas.height = height;
                    ctx.drawImage(img, 0, 0, width, height);
                    
                    canvas.toBlob((blob) => {
                        if (!blob) {
                            reject(new Error('Failed to compress image'));
                            return;
                        }
                        
                        const savings = Math.round(
                            ((imageData.originalSize - blob.size) / imageData.originalSize) * 100
                        );
                        
                        resolve({
                            ...imageData,
                            processedSize: blob.size,
                            processedBlob: blob,
                            processedUrl: URL.createObjectURL(blob),
                            processedWidth: width,
                            processedHeight: height,
                            format: format,
                            quality: Math.round(quality * 100),
                            savings: Math.max(0, savings),
                            processed: true
                        });
                        
                    }, this.getMimeType(format), quality);
                    
                } catch (error) {
                    reject(error);
                }
            };
            
            img.onerror = reject;
            img.src = imageData.dataUrl;
        });
    }

    calculateDimensions(originalWidth, originalHeight, maxWidth) {
        if (!maxWidth || originalWidth <= maxWidth) {
            return { width: originalWidth, height: originalHeight };
        }
        
        const ratio = maxWidth / originalWidth;
        return {
            width: maxWidth,
            height: Math.round(originalHeight * ratio)
        };
    }

    getMimeType(format) {
        const mimeTypes = {
            'jpeg': 'image/jpeg',
            'png': 'image/png',
            'webp': 'image/webp'
        };
        return mimeTypes[format] || 'image/jpeg';
    }

    /**
     * Display results
     */
    displayResults() {
        console.log('🎨 === DISPLAY RESULTS ===');
        console.log('Processed images count:', this.processedImages.length);
        
        if (!this.cardGrid || !this.resultsSection) {
            console.error('❌ Required elements not found');
            return;
        }
        
        if (this.processedImages.length === 0) {
            console.log('⚠️ No processed images to display');
            return;
        }
        
        try {
            // Clear existing cards
            this.cardGrid.innerHTML = '';
            
            // Create cards for all processed images
            this.processedImages.forEach((image, index) => {
                console.log(`🃏 Creating card ${index + 1} for: ${image.name}`);
                const card = this.createImageCard(image, index);
                this.cardGrid.appendChild(card);
            });
            
            console.log('✅ Cards created:', this.cardGrid.children.length);
            
            // Show results section
            this.showResultsSection();
            
        } catch (error) {
            console.error('❌ Error in displayResults:', error);
        }
    }

    /**
     * Create image card
     */
    createImageCard(image, index) {
        const card = document.createElement('div');
        card.className = 'image-card fade-in';
        card.style.animationDelay = `${index * 0.1}s`;
        
        const savings = image.savings || 0;
        const originalSizeText = this.formatFileSize(image.originalSize);
        const processedSizeText = this.formatFileSize(image.processedSize);
        
        // Different title for single vs batch mode
        let cardTitle = this.truncateFileName(image.name);
        if (this.currentMode === 'single' && image.presetName) {
            cardTitle = image.presetName;
        }
        
        card.innerHTML = `
            <div class="image-card__header">
                <img src="${image.processedUrl}" alt="${image.name}" class="image-card__preview" loading="lazy">
                <div class="image-card__status image-card__status--success">
                    Optimized
                </div>
            </div>
            <div class="image-card__body">
                <h3 class="image-card__title" title="${image.name}">${cardTitle}</h3>
                
                ${this.currentMode === 'single' && image.presetName ? `
                    <div class="image-card__preset">
                        <span class="image-card__preset-badge">${image.presetName}</span>
                    </div>
                ` : ''}
                
                <div class="image-card__stats">
                    <div class="image-card__stat">
                        <div class="image-card__stat-label">Original</div>
                        <div class="image-card__stat-value">${originalSizeText}</div>
                    </div>
                    <div class="image-card__stat">
                        <div class="image-card__stat-label">Optimized</div>
                        <div class="image-card__stat-value">${processedSizeText}</div>
                    </div>
                </div>
                
                ${savings > 0 ? `
                    <div class="image-card__savings">
                        <div class="image-card__savings-text">
                            ${savings}% size reduction
                        </div>
                    </div>
                ` : ''}
                
                <div class="image-card__details">
                    <small>Format: ${image.format?.toUpperCase() || 'N/A'}, Quality: ${image.quality || 'N/A'}%${image.processedWidth ? `, ${image.processedWidth}×${image.processedHeight}px` : ''}</small>
                </div>
                
                <div class="image-card__actions">
                    <button class="btn btn--primary image-card__btn" onclick="imageOptimizer.downloadImage(${index})">
                        <svg class="icon__feathericons btn__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                            <polyline points="7,10 12,15 17,10"></polyline>
                            <line x1="12" y1="15" x2="12" y2="3"></line>
                        </svg>
                        Download
                    </button>
                </div>
            </div>
        `;
        
        return card;
    }

    /**
     * Download functions
     */
    downloadImage(index) {
        const image = this.processedImages[index];
        if (!image || !image.processedBlob) return;
        
        const link = document.createElement('a');
        link.href = image.processedUrl;
        link.download = this.generateFileName(image);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    async downloadAll() {
        if (this.processedImages.length === 0) return;
        
        for (let i = 0; i < this.processedImages.length; i++) {
            this.downloadImage(i);
            if (i < this.processedImages.length - 1) {
                await new Promise(resolve => setTimeout(resolve, 500));
            }
        }
    }

    generateFileName(image) {
        const nameWithoutExt = image.name.replace(/\.[^/.]+$/, '');
        const extension = this.getFileExtension(image.format);
        
        let suffix = '_optimized';
        if (this.currentMode === 'single' && image.presetKey) {
            suffix = `_${image.presetKey}`;
        }
        
        return `${nameWithoutExt}${suffix}.${extension}`;
    }

    getFileExtension(format) {
        const extensions = {
            'jpeg': 'jpg',
            'png': 'png',
            'webp': 'webp'
        };
        return extensions[format] || 'jpg';
    }

    /**
     * Utility functions
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }

    truncateFileName(filename, maxLength = 25) {
        if (!filename || filename.length <= maxLength) return filename;
        
        const extension = filename.split('.').pop();
        const nameWithoutExt = filename.replace(/\.[^/.]+$/, '');
        const truncated = nameWithoutExt.substring(0, maxLength - extension.length - 4) + '...';
        
        return `${truncated}.${extension}`;
    }

    /**
     * UI Management
     */
    showProgress(text, progress) {
        if (this.progressText) this.progressText.textContent = text;
        this.updateProgress(progress);
        if (this.progressSection) this.progressSection.style.display = 'block';
    }

    updateProgress(progress) {
        if (this.progressFill) {
            this.progressFill.style.width = `${Math.min(100, Math.max(0, progress))}%`;
        }
    }

    hideProgress() {
        if (this.progressSection) this.progressSection.style.display = 'none';
    }

    showFiltersSection() {
        if (this.filtersSection) {
            this.filtersSection.style.display = 'block';
            this.filtersSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    showResultsSection() {
        console.log('🎯 Showing results section');
        if (this.resultsSection) {
            this.resultsSection.style.display = 'block';
            this.resultsSection.offsetHeight; // Force reflow
            setTimeout(() => {
                this.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        }
    }

    enableDownloadButton() {
        if (this.downloadAllBtn) this.downloadAllBtn.disabled = false;
    }

    /**
     * Clear and reset
     */
    clearAll() {
        this.images = [];
        this.processedImages = [];
        if (this.cardGrid) this.cardGrid.innerHTML = '';
        if (this.resultsSection) this.resultsSection.style.display = 'none';
        if (this.filtersSection) this.filtersSection.style.display = 'none';
        this.updateProcessButtonState();
        if (this.downloadAllBtn) this.downloadAllBtn.disabled = true;
    }

    resetApp() {
        this.clearAll();
        this.hideProgress();
    }

    async storeProcessedImage(imageData) {
        if (!this.db) return;
        try {
            const transaction = this.db.transaction(['processedImages'], 'readwrite');
            const store = transaction.objectStore('processedImages');
            await store.add({
                id: Date.now() + Math.random(),
                ...imageData,
                timestamp: Date.now()
            });
        } catch (error) {
            console.warn('Failed to store processed image:', error);
        }
    }

    showError(message) {
        console.error('❌ Error:', message);
        
        const toast = document.createElement('div');
        toast.className = 'error-toast';
        toast.innerHTML = `
            <div style="display: flex; align-items: center; gap: 8px;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="15" y1="9" x2="9" y2="15"></line>
                    <line x1="9" y1="9" x2="15" y2="15"></line>
                </svg>
                <span>${message}</span>
            </div>
        `;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--color-error);
            color: white;
            padding: 16px 24px;
            border-radius: 8px;
            box-shadow: var(--shadow-lg);
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
            max-width: 400px;
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            if (document.body.contains(toast)) {
                toast.style.animation = 'slideOut 0.3s ease-out';
                setTimeout(() => {
                    if (document.body.contains(toast)) {
                        document.body.removeChild(toast);
                    }
                }, 300);
            }
        }, 5000);
        
        toast.addEventListener('click', () => {
            toast.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => {
                if (document.body.contains(toast)) {
                    document.body.removeChild(toast);
                }
            }, 300);
        });
        
        this.hideProgress();
    }
}
