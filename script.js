class UIDesigner {
    constructor() {
        this.canvas = document.getElementById('designCanvas');
        this.propertiesPanel = document.getElementById('propertiesPanel');
        this.outputPanel = document.getElementById('outputPanel');
        this.outputLog = document.getElementById('outputLog');
        this.codeEditor = document.getElementById('codeEditor');
        this.codeEditorPanel = document.querySelector('.code-editor');
        this.selectedElement = null;
        this.copiedElement = null; // For cut/copy/paste functionality
        this.elementCounter = 0;
        this.history = [];
        this.historyIndex = -1;
        this.isCodeView = false; // Track current view mode
        this.snapToGrid = false; // For snap to grid functionality
        this.gridSize = 10; // Grid size in pixels
        this.currentTheme = 'light'; // Current theme (dark or light) - default to light
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        // Set default theme to light
        this.setTheme('light');
        this.saveState(); // Initial state
    }

    setupEventListeners() {
        // Toolbox components drag events
        const components = document.querySelectorAll('.component');
        components.forEach(component => {
            component.addEventListener('dragstart', (e) => this.handleDragStart(e));
        });

        // Canvas events
        this.canvas.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.canvas.addEventListener('drop', (e) => this.handleDrop(e));
        this.canvas.addEventListener('click', (e) => this.handleCanvasClick(e));
        
        // Document events for keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        
        // Output panel export button
        document.getElementById('exportZipBtn').addEventListener('click', () => {
            this.exportAsZip();
        });
        
        // Code editor buttons
        document.getElementById('saveCodeBtn').addEventListener('click', () => {
            this.saveAndApplyCode();
        });
        
        document.getElementById('toggleViewBtn').addEventListener('click', () => {
            this.toggleView();
        });
    }

    handleDragStart(e) {
        e.dataTransfer.setData('text/plain', e.target.dataset.type);
    }

    handleDragOver(e) {
        e.preventDefault();
    }

    handleDrop(e) {
        e.preventDefault();
        const type = e.dataTransfer.getData('text/plain');
        if (!type) return;

        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        this.createElement(type, x, y);
        this.saveState();
    }

    createElement(type, x, y) {
        this.elementCounter++;
        const element = document.createElement('div');
        element.className = 'design-element';
        element.id = `${type}-${this.elementCounter}`;
        element.style.left = `${x}px`;
        element.style.top = `${y}px`;

        switch (type) {
            case 'button':
                element.textContent = 'Button';
                element.style.width = '80px';
                element.style.height = '30px';
                element.style.backgroundColor = '#0078d7';
                element.style.color = 'white';
                element.style.display = 'flex';
                element.style.alignItems = 'center';
                element.style.justifyContent = 'center';
                element.style.cursor = 'pointer';
                element.style.border = 'none';
                element.style.borderRadius = '3px';
                break;
            case 'textbox':
                element.textContent = 'Textbox';
                element.style.width = '150px';
                element.style.height = '30px';
                element.style.backgroundColor = '#333337';
                element.style.color = '#d4d4d4';
                element.style.border = '1px solid #3f3f46';
                element.style.padding = '5px';
                element.style.display = 'flex';
                element.style.alignItems = 'center';
                break;
            case 'label':
                element.textContent = 'Label';
                element.style.width = '80px';
                element.style.height = '20px';
                element.style.display = 'flex';
                element.style.alignItems = 'center';
                break;
            case 'checkbox':
                element.innerHTML = '<input type="checkbox" id="cb-' + this.elementCounter + '"> <label for="cb-' + this.elementCounter + '">Checkbox</label>';
                element.style.width = '120px';
                element.style.height = '20px';
                break;
            case 'radio':
                element.innerHTML = '<input type="radio" name="radio-group" id="rb-' + this.elementCounter + '"> <label for="rb-' + this.elementCounter + '">Radio</label>';
                element.style.width = '100px';
                element.style.height = '20px';
                break;
            case 'input':
                element.innerHTML = '<input type="text" value="Input Box" style="width:100%;height:100%;background:#333337;color:#d4d4d4;border:1px solid #3f3f46;padding:5px;">';
                element.style.width = '150px';
                element.style.height = '30px';
                break;
            case 'textarea':
                element.innerHTML = '<textarea style="width:100%;height:100%;background:#333337;color:#d4d4d4;border:1px solid #3f3f46;padding:5px;">Text Area</textarea>';
                element.style.width = '200px';
                element.style.height = '100px';
                break;
            case 'select':
                element.innerHTML = '<select style="width:100%;height:100%;background:#333337;color:#d4d4d4;border:1px solid #3f3f46;padding:5px;"><option>Option 1</option><option>Option 2</option><option>Option 3</option></select>';
                element.style.width = '150px';
                element.style.height = '30px';
                break;
            case 'image':
                element.innerHTML = '<div style="width:100%;height:100%;background:#333337;border:1px dashed #3f3f46;display:flex;align-items:center;justify-content:center;color:#d4d4d4;font-size:12px;">Click to add image</div>';
                element.style.width = '150px';
                element.style.height = '100px';
                break;
            case 'panel':
                element.innerHTML = '<div style="width:100%;height:100%;background:#333337;border:1px solid #3f3f46;padding:10px;display:flex;align-items:center;justify-content:center;color:#d4d4d4;font-size:12px;">Panel - Drag elements here</div>';
                element.style.width = '250px';
                element.style.height = '200px';
                // Make panel a drop target
                element.addEventListener('dragover', (e) => {
                    e.preventDefault();
                });
                
                element.addEventListener('drop', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const type = e.dataTransfer.getData('text/plain');
                    if (type) {
                        // In a full implementation, this would add the element to the panel
                        this.logToOutput(`Dropped ${type} onto panel`);
                    }
                });
                break;
            case 'divider':
                element.innerHTML = '<hr style="width:100%;border:1px solid #3f3f46;margin:5px 0;">';
                element.style.width = '200px';
                element.style.height = '10px';
                break;
            case 'link':
                element.innerHTML = '<a href="#" style="color:#0078d7;text-decoration:underline;">Link</a>';
                element.style.width = '50px';
                element.style.height = '20px';
                break;
        }

        // Add horror theme effects
        this.addHorrorEffects(element);
        
        // Store element data for serialization
        element.dataset.elementData = JSON.stringify({
            type: type,
            id: element.id,
            style: {
                left: element.style.left,
                top: element.style.top,
                width: element.style.width,
                height: element.style.height,
                backgroundColor: element.style.backgroundColor,
                color: element.style.color,
                fontSize: window.getComputedStyle(element).fontSize,
                // Add other important styles as needed
            },
            content: element.innerHTML
        });
        
        // Set initial theme class
        element.classList.add(this.currentTheme + '-theme');
        
        // Make element draggable
        this.makeElementDraggable(element);
        this.makeElementResizable(element);
        this.makeElementSelectable(element);

        this.canvas.appendChild(element);
        return element;
    }

    makeElementDraggable(element) {
        let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
        
        element.onmousedown = (e) => {
            if (e.target.tagName === 'INPUT') return;
            
            e.preventDefault();
            // Get the mouse cursor position at startup
            pos3 = e.clientX;
            pos4 = e.clientY;
            
            document.onmouseup = () => {
                document.onmouseup = null;
                document.onmousemove = null;
                
                // Snap to grid if enabled
                if (this.snapToGrid) {
                    this.snapToGridPosition(element);
                }
                
                this.saveState();
            };
            
            document.onmousemove = (e) => {
                e.preventDefault();
                // Calculate the new cursor position
                pos1 = pos3 - e.clientX;
                pos2 = pos4 - e.clientY;
                pos3 = e.clientX;
                pos4 = e.clientY;
                
                // Set the element's new position
                element.style.top = (element.offsetTop - pos2) + "px";
                element.style.left = (element.offsetLeft - pos1) + "px";
            };
        };
    }

    makeElementResizable(element) {
        // Create resize handles
        const positions = ['nw', 'ne', 'sw', 'se'];
        positions.forEach(pos => {
            const handle = document.createElement('div');
            handle.className = `resize-handle ${pos}`;
            element.appendChild(handle);
            
            handle.onmousedown = (e) => {
                e.stopPropagation();
                const startX = e.clientX;
                const startY = e.clientY;
                const startWidth = parseInt(document.defaultView.getComputedStyle(element).width, 10);
                const startHeight = parseInt(document.defaultView.getComputedStyle(element).height, 10);
                const startLeft = element.offsetLeft;
                const startTop = element.offsetTop;
                
                const doDrag = (e) => {
                    if (pos.includes('e')) {
                        element.style.width = (startWidth + e.clientX - startX) + 'px';
                    }
                    if (pos.includes('s')) {
                        element.style.height = (startHeight + e.clientY - startY) + 'px';
                    }
                    if (pos.includes('w')) {
                        const newWidth = startWidth - (e.clientX - startX);
                        element.style.width = newWidth + 'px';
                        element.style.left = (startLeft + (e.clientX - startX)) + 'px';
                    }
                    if (pos.includes('n')) {
                        const newHeight = startHeight - (e.clientY - startY);
                        element.style.height = newHeight + 'px';
                        element.style.top = (startTop + (e.clientY - startY)) + 'px';
                    }
                    
                    // Update properties if this element is selected
                    if (this.selectedElement === element) {
                        this.showProperties(element);
                    }
                };
                
                document.addEventListener('mousemove', doDrag);
                document.addEventListener('mouseup', () => {
                    document.removeEventListener('mousemove', doDrag);
                    this.saveState();
                }, {once: true});
            };
        });
    }

    makeElementSelectable(element) {
        element.addEventListener('click', (e) => {
            e.stopPropagation();
            this.selectElement(element);
        });
        
        // Handle double-click for text editing
        element.addEventListener('dblclick', (e) => {
            if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'LABEL') {
                this.editElementText(element);
            }
        });
    }

    selectElement(element) {
        // Deselect previous element
        if (this.selectedElement) {
            this.selectedElement.classList.remove('selected');
            // Hide resize handles
            const handles = this.selectedElement.querySelectorAll('.resize-handle');
            handles.forEach(handle => handle.style.display = 'none');
        }
        
        // Select new element
        this.selectedElement = element;
        element.classList.add('selected');
        
        // Show resize handles
        const handles = element.querySelectorAll('.resize-handle');
        handles.forEach(handle => handle.style.display = 'block');
        
        // Show properties
        this.showProperties(element);
        
        // Update code editor if in code view
        if (this.isCodeView) {
            this.updateCodeEditor();
        }
    }

    handleCanvasClick(e) {
        // If clicking on the canvas (not an element), deselect
        if (e.target === this.canvas) {
            if (this.selectedElement) {
                this.selectedElement.classList.remove('selected');
                // Hide resize handles
                const handles = this.selectedElement.querySelectorAll('.resize-handle');
                handles.forEach(handle => handle.style.display = 'none');
                this.selectedElement = null;
            }
            this.propertiesPanel.innerHTML = '<p>Select an element to edit its properties</p>';
        }
    }

    showProperties(element) {
        const type = element.id.split('-')[0];
        let html = `<div class="property-group">
            <h3>${type.charAt(0).toUpperCase() + type.slice(1)} Properties</h3>`;
        
        // Position properties
        html += `
            <div class="property-item">
                <label>X Position</label>
                <input type="number" id="prop-x" value="${parseInt(element.style.left)}">
            </div>
            <div class="property-item">
                <label>Y Position</label>
                <input type="number" id="prop-y" value="${parseInt(element.style.top)}">
            </div>
            <div class="property-item">
                <label>Width</label>
                <input type="number" id="prop-width" value="${parseInt(element.style.width)}">
            </div>
            <div class="property-item">
                <label>Height</label>
                <input type="number" id="prop-height" value="${parseInt(element.style.height)}">
            </div>`;
        
        // Text content
        if (type !== 'checkbox' && type !== 'radio' && type !== 'input' && type !== 'image' && type !== 'panel') {
            html += `
                <div class="property-item">
                    <label>Text</label>
                    <input type="text" id="prop-text" value="${element.textContent}">
                </div>`;
        }
        
        // Special properties for link
        if (type === 'link') {
            const link = element.querySelector('a');
            html += `
                <div class="property-item">
                    <label>Link URL</label>
                    <input type="text" id="prop-link-url" value="${link ? link.href : '#'}">
                </div>`;
        }
        
        // Special properties for image
        if (type === 'image') {
            html += `
                <div class="property-item">
                    <label>Image URL</label>
                    <input type="text" id="prop-image-url" placeholder="Enter image URL">
                </div>
                <div class="property-item">
                    <button id="prop-image-upload">Upload Image</button>
                </div>`;
        }
        
        // Special properties for panel
        if (type === 'panel') {
            html += `
                <div class="property-item">
                    <label>Panel Title</label>
                    <input type="text" id="prop-panel-title" value="Panel">
                </div>
                <div class="property-item">
                    <label>Group Elements</label>
                    <button id="prop-group-elements">Group Selected Elements</button>
                </div>`;
        }
        
        // Color properties
        html += `
            <div class="property-item">
                <label>Background</label>
                <input type="color" id="prop-bg" value="${this.rgbToHex(element.style.backgroundColor) || '#333337'}">
            </div>
            <div class="property-item">
                <label>Text Color</label>
                <input type="color" id="prop-color" value="${this.rgbToHex(element.style.color) || '#d4d4d4'}">
            </div>
        `;
        
        // Font properties
        html += `
            <div class="property-item">
                <label>Font Size</label>
                <input type="number" id="prop-fontsize" value="${parseInt(window.getComputedStyle(element).fontSize) || 14}">
            </div>
            <div class="property-item">
                <label>Font Family</label>
                <select id="prop-fontfamily">
                    <option value="'Segoe UI', Tahoma, Geneva, Verdana, sans-serif">Segoe UI</option>
                    <option value="Arial, sans-serif">Arial</option>
                    <option value="Helvetica, sans-serif">Helvetica</option>
                    <option value="Courier New, monospace">Courier New</option>
                    <option value="Times New Roman, serif">Times New Roman</option>
                </select>
            </div>
            <div class="property-item">
                <label>Text Align</label>
                <select id="prop-textalign">
                    <option value="left" ${element.style.textAlign === 'left' || !element.style.textAlign ? 'selected' : ''}>Left</option>
                    <option value="center" ${element.style.textAlign === 'center' ? 'selected' : ''}>Center</option>
                    <option value="right" ${element.style.textAlign === 'right' ? 'selected' : ''}>Right</option>
                </select>
            </div>
        `;
        
        // Border properties
        html += `
            <div class="property-item">
                <label>Border Width</label>
                <input type="number" id="prop-borderwidth" value="${parseInt(element.style.borderWidth) || 1}">
            </div>
            <div class="property-item">
                <label>Border Color</label>
                <input type="color" id="prop-bordercolor" value="${this.rgbToHex(element.style.borderColor) || '#3f3f46'}">
            </div>
            <div class="property-item">
                <label>Border Radius</label>
                <input type="number" id="prop-borderradius" value="${parseInt(element.style.borderRadius) || 0}">
            </div>
        `;
        
        // Shadow properties
        html += `
            <div class="property-item">
                <label>Box Shadow</label>
                <input type="text" id="prop-boxshadow" value="${element.style.boxShadow || 'none'}">
            </div>
            <div class="property-item">
                <label>Padding</label>
                <input type="number" id="prop-padding" value="${parseInt(element.style.padding) || 0}">
            </div>
        `;
        
        // Z-index properties
        html += `
            <div class="property-group">
                <h3>Layering</h3>
                <div class="property-item">
                    <label>Z-Index</label>
                    <input type="number" id="prop-zindex" value="${parseInt(element.style.zIndex) || 0}">
                </div>
                <div class="property-item">
                    <button id="prop-bring-front">Bring to Front</button>
                </div>
                <div class="property-item">
                    <button id="prop-send-back">Send to Back</button>
                </div>
            </div>
        `;
        
        // Events section
        html += `
            <div class="property-group">
                <h3>Events</h3>
                <div class="property-item">
                    <label>OnClick</label>
                    <input type="text" id="prop-onclick" placeholder="JavaScript code">
                </div>
                <div class="property-item">
                    <label>OnHover</label>
                    <input type="text" id="prop-onhover" placeholder="JavaScript code">
                </div>
            </div>
        `;
        
        html += '</div>';
        
        // Action buttons
        html += `
            <div class="property-group">
                <button id="delete-btn">Delete Element</button>
                <button id="generate-code-btn">Generate Code</button>
                <button id="copy-code-btn">Copy to Clipboard</button>
            </div>
        `;
        
        this.propertiesPanel.innerHTML = html;
        
        // Attach event listeners to property inputs
        this.attachPropertyListeners(element);
    }

    attachPropertyListeners(element) {
        // Position properties
        document.getElementById('prop-x').addEventListener('input', (e) => {
            element.style.left = e.target.value + 'px';
        });
        
        document.getElementById('prop-y').addEventListener('input', (e) => {
            element.style.top = e.target.value + 'px';
        });
        
        document.getElementById('prop-width').addEventListener('input', (e) => {
            element.style.width = e.target.value + 'px';
        });
        
        document.getElementById('prop-height').addEventListener('input', (e) => {
            element.style.height = e.target.value + 'px';
        });
        
        // Text property
        const textProp = document.getElementById('prop-text');
        if (textProp) {
            textProp.addEventListener('input', (e) => {
                element.textContent = e.target.value;
            });
        }
        
        // Link URL property
        const linkUrlProp = document.getElementById('prop-link-url');
        if (linkUrlProp) {
            linkUrlProp.addEventListener('input', (e) => {
                const link = element.querySelector('a');
                if (link) {
                    link.href = e.target.value;
                }
            });
        }
        
        // Image URL property
        const imageUrlProp = document.getElementById('prop-image-url');
        if (imageUrlProp) {
            imageUrlProp.addEventListener('input', (e) => {
                const imgContainer = element.querySelector('div');
                imgContainer.innerHTML = `<img src="${e.target.value}" style="max-width:100%;max-height:100%;" onerror="this.onerror=null;this.src='';this.alt='Invalid Image URL';">`;
            });
        }
        
        // Image upload button
        const imageUploadBtn = document.getElementById('prop-image-upload');
        if (imageUploadBtn) {
            imageUploadBtn.addEventListener('click', () => {
                const url = prompt('Enter image URL:');
                if (url) {
                    const imgContainer = element.querySelector('div');
                    imgContainer.innerHTML = `<img src="${url}" style="max-width:100%;max-height:100%;" onerror="this.onerror=null;this.src='';this.alt='Invalid Image URL';">`;
                    // Update the URL input if it exists
                    if (imageUrlProp) {
                        imageUrlProp.value = url;
                    }
                }
            });
        }
        
        // Panel title property
        const panelTitleProp = document.getElementById('prop-panel-title');
        if (panelTitleProp) {
            panelTitleProp.addEventListener('input', (e) => {
                const panelContainer = element.querySelector('div');
                panelContainer.textContent = e.target.value;
            });
        }
        
        // Group elements button
        const groupElementsBtn = document.getElementById('prop-group-elements');
        if (groupElementsBtn) {
            groupElementsBtn.addEventListener('click', () => {
                this.groupSelectedElementsInPanel(element);
            });
        }
        
        // Color properties
        document.getElementById('prop-bg').addEventListener('input', (e) => {
            element.style.backgroundColor = e.target.value;
        });
        
        document.getElementById('prop-color').addEventListener('input', (e) => {
            element.style.color = e.target.value;
        });
        
        // Font size
        document.getElementById('prop-fontsize').addEventListener('input', (e) => {
            element.style.fontSize = e.target.value + 'px';
        });
        
        // Font family
        const fontFamilySelect = document.getElementById('prop-fontfamily');
        if (fontFamilySelect) {
            fontFamilySelect.addEventListener('change', (e) => {
                element.style.fontFamily = e.target.value;
            });
        }
        
        // Text align
        const textAlignSelect = document.getElementById('prop-textalign');
        if (textAlignSelect) {
            textAlignSelect.addEventListener('change', (e) => {
                element.style.textAlign = e.target.value;
            });
        }
        
        // Border properties
        const borderWidthInput = document.getElementById('prop-borderwidth');
        if (borderWidthInput) {
            borderWidthInput.addEventListener('input', (e) => {
                element.style.borderWidth = e.target.value + 'px';
                element.style.borderStyle = 'solid';
            });
        }
        
        const borderColorInput = document.getElementById('prop-bordercolor');
        if (borderColorInput) {
            borderColorInput.addEventListener('input', (e) => {
                element.style.borderColor = e.target.value;
                element.style.borderStyle = 'solid';
            });
        }
        
        const borderRadiusInput = document.getElementById('prop-borderradius');
        if (borderRadiusInput) {
            borderRadiusInput.addEventListener('input', (e) => {
                element.style.borderRadius = e.target.value + 'px';
            });
        }
        
        // Box shadow
        const boxShadowInput = document.getElementById('prop-boxshadow');
        if (boxShadowInput) {
            boxShadowInput.addEventListener('input', (e) => {
                element.style.boxShadow = e.target.value;
            });
        }
        
        // Padding
        const paddingInput = document.getElementById('prop-padding');
        if (paddingInput) {
            paddingInput.addEventListener('input', (e) => {
                element.style.padding = e.target.value + 'px';
            });
        }
        
        // Z-index
        const zIndexInput = document.getElementById('prop-zindex');
        if (zIndexInput) {
            zIndexInput.addEventListener('input', (e) => {
                element.style.zIndex = e.target.value;
            });
        }
        
        // Bring to front
        const bringFrontBtn = document.getElementById('prop-bring-front');
        if (bringFrontBtn) {
            bringFrontBtn.addEventListener('click', () => {
                this.bringToFront(element);
            });
        }
        
        // Send to back
        const sendBackBtn = document.getElementById('prop-send-back');
        if (sendBackBtn) {
            sendBackBtn.addEventListener('click', () => {
                this.sendToBack(element);
            });
        }
        
        // Event properties
        const onClickInput = document.getElementById('prop-onclick');
        if (onClickInput) {
            onClickInput.addEventListener('input', (e) => {
                element.onclick = null;
                if (e.target.value) {
                    try {
                        element.onclick = new Function(e.target.value);
                    } catch (err) {
                        console.error('Invalid JavaScript for onClick event:', err);
                    }
                }
            });
        }
        
        const onHoverInput = document.getElementById('prop-onhover');
        if (onHoverInput) {
            onHoverInput.addEventListener('input', (e) => {
                element.onmouseenter = null;
                element.onmouseleave = null;
                if (e.target.value) {
                    try {
                        element.onmouseenter = new Function(e.target.value);
                        element.onmouseleave = new Function('this.style.opacity = 1;');
                    } catch (err) {
                        console.error('Invalid JavaScript for onHover event:', err);
                    }
                }
            });
        }
        
        // Input change events for form elements
        if (element.tagName === 'INPUT' || element.querySelector('input')) {
            const inputElement = element.tagName === 'INPUT' ? element : element.querySelector('input');
            if (inputElement) {
                inputElement.addEventListener('input', (e) => {
                    this.logToOutput(`Input changed: ${e.target.value}`);
                });
                
                inputElement.addEventListener('change', (e) => {
                    this.logToOutput(`Input value changed: ${e.target.value}`);
                });
            }
        }
        
        if (element.tagName === 'TEXTAREA' || element.querySelector('textarea')) {
            const textareaElement = element.tagName === 'TEXTAREA' ? element : element.querySelector('textarea');
            if (textareaElement) {
                textareaElement.addEventListener('input', (e) => {
                    this.logToOutput(`Textarea changed: ${e.target.value.substring(0, 20)}...`);
                });
                
                textareaElement.addEventListener('change', (e) => {
                    this.logToOutput(`Textarea value changed: ${e.target.value.substring(0, 20)}...`);
                });
            }
        }
        
        if (element.tagName === 'SELECT' || element.querySelector('select')) {
            const selectElement = element.tagName === 'SELECT' ? element : element.querySelector('select');
            if (selectElement) {
                selectElement.addEventListener('change', (e) => {
                    this.logToOutput(`Selection changed: ${e.target.value}`);
                });
            }
        }
        
        // Delete button
        document.getElementById('delete-btn').addEventListener('click', () => {
            element.remove();
            this.selectedElement = null;
            this.propertiesPanel.innerHTML = '<p>Select an element to edit its properties</p>';
            this.saveState();
        });
        
        // Generate code button
        document.getElementById('generate-code-btn').addEventListener('click', () => {
            this.generateCode();
        });
        
        // Copy to clipboard button
        document.getElementById('copy-code-btn').addEventListener('click', () => {
            this.copyToClipboard();
        });
    }

    editElementText(element) {
        const currentText = element.textContent;
        const input = document.createElement('input');
        input.type = 'text';
        input.value = currentText;
        input.style.width = '100%';
        input.style.background = element.style.backgroundColor;
        input.style.color = element.style.color;
        input.style.border = '1px solid #0078d7';
        input.style.padding = '2px';
        
        element.innerHTML = '';
        element.appendChild(input);
        input.focus();
        
        const saveText = () => {
            element.textContent = input.value;
            this.showProperties(element); // Refresh properties panel
            this.saveState();
        };
        
        input.addEventListener('blur', saveText);
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                saveText();
            }
        });
    }

    rgbToHex(rgb) {
        if (!rgb) return '';
        const match = rgb.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/);
        if (!match) return rgb;
        
        const hex = (x) => {
            const hex = parseInt(x).toString(16);
            return hex.length === 1 ? '0' + hex : hex;
        };
        
        return '#' + hex(match[1]) + hex(match[2]) + hex(match[3]);
    }

    setupMenuEventListeners() {
        // File menu
        document.getElementById('new-project').addEventListener('click', () => {
            this.newProject();
        });
        
        document.getElementById('open-project').addEventListener('click', () => {
            this.openProject();
        });
        
        document.getElementById('save-project').addEventListener('click', () => {
            this.saveProject();
        });
        
        document.getElementById('export-html').addEventListener('click', () => {
            this.generateCode();
        });
        
        document.getElementById('export-zip').addEventListener('click', () => {
            this.exportAsZip();
        });
        
        document.getElementById('exit-app').addEventListener('click', () => {
            this.exitApp();
        });
        
        // Edit menu
        document.getElementById('undo-action').addEventListener('click', () => {
            this.undo();
        });
        
        document.getElementById('redo-action').addEventListener('click', () => {
            this.redo();
        });
        
        document.getElementById('cut-element').addEventListener('click', () => {
            this.cutElement();
        });
        
        document.getElementById('copy-element').addEventListener('click', () => {
            this.copyElement();
        });
        
        document.getElementById('paste-element').addEventListener('click', () => {
            this.pasteElement();
        });
        
        document.getElementById('delete-element').addEventListener('click', () => {
            this.deleteSelectedElement();
        });
        
        // View menu
        document.getElementById('toolbox-toggle').addEventListener('click', () => {
            this.toggleToolbox();
        });
        
        document.getElementById('properties-toggle').addEventListener('click', () => {
            this.toggleProperties();
        });
        
        document.getElementById('output-toggle').addEventListener('click', () => {
            this.toggleOutputPanel();
        });
        
        document.getElementById('code-view-toggle').addEventListener('click', () => {
            this.toggleView();
        });
        
        document.getElementById('fullscreen-toggle').addEventListener('click', () => {
            this.toggleFullscreen();
        });
        
        document.getElementById('theme-dark').addEventListener('click', () => {
            this.setTheme('dark');
        });
        
        document.getElementById('theme-light').addEventListener('click', () => {
            this.setTheme('light');
        });
        
        // Tools menu
        document.getElementById('snap-grid').addEventListener('click', () => {
            this.toggleSnapToGrid();
        });
        
        document.getElementById('align-tools').addEventListener('click', () => {
            this.showAlignTools();
        });
        
        document.getElementById('code-generator').addEventListener('click', () => {
            this.generateCode();
        });
        
        // Help menu
        document.getElementById('documentation').addEventListener('click', () => {
            this.showDocumentation();
        });
        
        document.getElementById('about-app').addEventListener('click', () => {
            this.showAbout();
        });
        
        // Theme toggle
        document.getElementById('theme-toggle').addEventListener('click', () => {
            this.toggleTheme();
        });
    }
    
    handleKeyDown(e) {
        // Delete selected element with Delete key
        if (e.key === 'Delete' && this.selectedElement) {
            this.selectedElement.remove();
            this.selectedElement = null;
            this.propertiesPanel.innerHTML = '<p>Select an element to edit its properties</p>';
            this.saveState();
        }
        
        // Undo/Redo with Ctrl+Z and Ctrl+Y
        if (e.ctrlKey) {
            if (e.key === 'z' || e.key === 'Z') {
                e.preventDefault();
                this.undo();
            } else if (e.key === 'y' || e.key === 'Y') {
                e.preventDefault();
                this.redo();
            }
        }
    }

    saveState() {
        this.historyIndex++;
        this.history.splice(this.historyIndex);
        this.history.push(this.canvas.innerHTML);
        
        // Update code editor if in code view
        if (this.isCodeView) {
            this.updateCodeEditor();
        }
    }

    undo() {
        if (this.historyIndex > 0) {
            this.historyIndex--;
            this.canvas.innerHTML = this.history[this.historyIndex];
            this.reinitializeElements();
            this.propertiesPanel.innerHTML = '<p>Select an element to edit its properties</p>';
        }
    }

    redo() {
        if (this.historyIndex < this.history.length - 1) {
            this.historyIndex++;
            this.canvas.innerHTML = this.history[this.historyIndex];
            this.reinitializeElements();
        }
    }
    
    // Menu functionality methods
    newProject() {
        if (confirm('Are you sure you want to start a new project? All unsaved changes will be lost.')) {
            this.canvas.innerHTML = '';
            this.selectedElement = null;
            this.propertiesPanel.innerHTML = '<p>Select an element to edit its properties</p>';
            this.saveState();
            this.logToOutput('New project created');
        }
    }
    
    openProject() {
        // Create file input element
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = '.json,.html';
        
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const content = event.target.result;
                    
                    if (file.name.endsWith('.json')) {
                        // Handle JSON project file
                        const projectData = JSON.parse(content);
                        this.loadProjectFromData(projectData);
                    } else if (file.name.endsWith('.html')) {
                        // Handle HTML file
                        this.loadProjectFromHTML(content);
                    }
                    
                    this.logToOutput(`Project loaded from ${file.name}`);
                } catch (error) {
                    console.error('Error loading project:', error);
                    this.logToOutput(`Error loading project: ${error.message}`);
                    alert('Error loading project: ' + error.message);
                }
            };
            
            if (file.name.endsWith('.json')) {
                reader.readAsText(file);
            } else {
                reader.readAsText(file);
            }
        });
        
        fileInput.click();
    }
    
    loadProjectFromData(projectData) {
        // Clear current canvas
        this.canvas.innerHTML = '';
        
        // Load elements
        if (projectData.elements) {
            projectData.elements.forEach(elementData => {
                const element = document.createElement('div');
                element.className = 'design-element';
                element.id = elementData.id;
                element.style.cssText = elementData.style;
                element.innerHTML = elementData.content;
                
                this.canvas.appendChild(element);
                this.makeElementDraggable(element);
                this.makeElementResizable(element);
                this.makeElementSelectable(element);
            });
        }
        
        // Reinitialize elements
        this.reinitializeElements();
        this.logToOutput('Project loaded from JSON data');
    }
    
    loadProjectFromHTML(htmlContent) {
        // For now, just log that we would parse HTML
        this.logToOutput('HTML project loading would parse HTML content in a full implementation');
        alert('HTML project loading would parse HTML content in a full implementation');
    }
    
    saveProject() {
        // Collect project data
        const projectData = {
            elements: [],
            createdAt: new Date().toISOString(),
            version: '1.0'
        };
        
        // Collect all elements
        const elements = this.canvas.querySelectorAll('.design-element');
        elements.forEach(element => {
            projectData.elements.push({
                id: element.id,
                type: element.id.split('-')[0],
                style: element.style.cssText,
                content: element.innerHTML
            });
        });
        
        // Convert to JSON
        const jsonData = JSON.stringify(projectData, null, 2);
        
        // Create download link
        const blob = new Blob([jsonData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'web-ui-project.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.logToOutput('Project saved as JSON file');
    }
    
    exitApp() {
        if (confirm('Are you sure you want to exit?')) {
            window.close();
        }
    }
    
    deleteSelectedElement() {
        if (this.selectedElement) {
            this.selectedElement.remove();
            this.selectedElement = null;
            this.propertiesPanel.innerHTML = '<p>Select an element to edit its properties</p>';
            this.saveState();
            this.logToOutput('Element deleted');
        }
    }
    
    toggleOutputPanel() {
        const outputPanel = document.querySelector('.output');
        if (outputPanel.style.display === 'none' || !outputPanel.style.display) {
            outputPanel.style.display = 'flex';
            this.logToOutput('Output panel opened');
        } else {
            outputPanel.style.display = 'none';
            this.logToOutput('Output panel closed');
        }
    }
    
    exportAsZip() {
        this.logToOutput('Exporting project as ZIP...');
        
        // In a real implementation, this would create a ZIP file
        // For now, we'll just simulate the process
        setTimeout(() => {
            this.logToOutput('Project exported as ZIP successfully');
            alert('Project would be exported as ZIP in a full implementation');
        }, 1000);
    }
    
    logToOutput(message) {
        const timestamp = new Date().toLocaleTimeString();
        this.outputLog.innerHTML += `[${timestamp}] ${message}\n`;
        this.outputLog.scrollTop = this.outputLog.scrollHeight;
    }
    
    // Code editor methods
    toggleView() {
        if (this.isCodeView) {
            // Switch to design view
            this.codeEditorPanel.style.display = 'none';
            document.querySelector('.canvas').style.display = 'flex';
            document.getElementById('toggleViewBtn').textContent = 'Switch to Code';
            // Update any menu items if they exist
            const menuToggle = document.getElementById('code-view-toggle');
            if (menuToggle) {
                menuToggle.textContent = 'Code View';
            }
            this.isCodeView = false;
        } else {
            // Switch to code view
            this.updateCodeEditor();
            this.codeEditorPanel.style.display = 'flex';
            document.querySelector('.canvas').style.display = 'none';
            document.getElementById('toggleViewBtn').textContent = 'Switch to Design';
            // Update any menu items if they exist
            const menuToggle = document.getElementById('code-view-toggle');
            if (menuToggle) {
                menuToggle.textContent = 'Design View';
            }
            this.isCodeView = true;
        }
    }
    
    updateCodeEditor() {
        // Generate only the container content for easier editing
        let containerContent = '';
        const elements = this.canvas.querySelectorAll('.design-element');
        
        elements.forEach(element => {
            const id = element.id;
            const type = id.split('-')[0];
            
            // Generate the appropriate HTML tag based on element type
            switch (type) {
                case 'button':
                    containerContent += `        <button id="${id}" style="position: absolute; left: ${element.style.left}; top: ${element.style.top}; width: ${element.style.width}; height: ${element.style.height}; background-color: ${element.style.backgroundColor}; color: ${element.style.color}; font-size: ${window.getComputedStyle(element).fontSize};">${element.textContent}</button>\n`;
                    break;
                case 'textbox':
                case 'label':
                    containerContent += `        <div id="${id}" style="position: absolute; left: ${element.style.left}; top: ${element.style.top}; width: ${element.style.width}; height: ${element.style.height}; background-color: ${element.style.backgroundColor}; color: ${element.style.color}; font-size: ${window.getComputedStyle(element).fontSize};">${element.textContent}</div>\n`;
                    break;
                case 'checkbox':
                case 'radio':
                    containerContent += `        <div id="${id}" style="position: absolute; left: ${element.style.left}; top: ${element.style.top}; width: ${element.style.width}; height: ${element.style.height};">${element.innerHTML}</div>\n`;
                    break;
                case 'input':
                    const input = element.querySelector('input');
                    if (input) {
                        containerContent += `        <input type="text" id="${id}" value="${input.value}" style="position: absolute; left: ${element.style.left}; top: ${element.style.top}; width: ${element.style.width}; height: ${element.style.height}; background: ${input.style.background}; color: ${input.style.color}; border: ${input.style.border}; padding: ${input.style.padding};">\n`;
                    }
                    break;
                case 'textarea':
                    const textarea = element.querySelector('textarea');
                    if (textarea) {
                        containerContent += `        <textarea id="${id}" style="position: absolute; left: ${element.style.left}; top: ${element.style.top}; width: ${element.style.width}; height: ${element.style.height}; background: ${textarea.style.background}; color: ${textarea.style.color}; border: ${textarea.style.border}; padding: ${textarea.style.padding};">${textarea.value}</textarea>\n`;
                    }
                    break;
                case 'select':
                    const select = element.querySelector('select');
                    if (select) {
                        containerContent += `        <select id="${id}" style="position: absolute; left: ${element.style.left}; top: ${element.style.top}; width: ${element.style.width}; height: ${element.style.height}; background: ${select.style.background}; color: ${select.style.color}; border: ${select.style.border}; padding: ${select.style.padding};">${select.innerHTML}</select>\n`;
                    }
                    break;
                case 'image':
                    containerContent += `        <div id="${id}" style="position: absolute; left: ${element.style.left}; top: ${element.style.top}; width: ${element.style.width}; height: ${element.style.height}; background: ${element.style.backgroundColor}; border: ${element.style.border}; display: flex; align-items: center; justify-content: center; color: ${element.style.color};">${element.innerHTML}</div>\n`;
                    break;
                case 'panel':
                    containerContent += `        <div id="${id}" style="position: absolute; left: ${element.style.left}; top: ${element.style.top}; width: ${element.style.width}; height: ${element.style.height}; background: ${element.style.backgroundColor}; border: ${element.style.border}; padding: ${element.style.padding};">${element.innerHTML}</div>\n`;
                    break;
                case 'divider':
                    containerContent += `        <hr id="${id}" style="position: absolute; left: ${element.style.left}; top: ${element.style.top}; width: ${element.style.width}; border: ${element.style.border}; margin: ${element.style.margin};">\n`;
                    break;
                case 'link':
                    const link = element.querySelector('a');
                    if (link) {
                        containerContent += `        <a id="${id}" href="${link.href}" style="position: absolute; left: ${element.style.left}; top: ${element.style.top}; width: ${element.style.width}; height: ${element.style.height}; color: ${link.style.color}; text-decoration: ${link.style.textDecoration};">${link.textContent}</a>\n`;
                    }
                    break;
                default:
                    containerContent += `        <div id="${id}" style="position: absolute; left: ${element.style.left}; top: ${element.style.top}; width: ${element.style.width}; height: ${element.style.height};">${element.innerHTML}</div>\n`;
            }
        });
        
        this.codeEditor.value = containerContent;
    }
    
    saveAndApplyCode() {
        const code = this.codeEditor.value;
        
        try {
            // Parse the HTML code and update the canvas
            this.updateCanvasFromCode(code);
            this.logToOutput('Code saved and applied successfully');
        } catch (error) {
            console.error('Error applying code:', error);
            this.logToOutput('Error applying code: ' + error.message);
            alert('Error applying code: ' + error.message);
        }
    }
    
    updateCanvasFromCode(code) {
        // For the simplified editor, we're just editing the container content
        // We need to parse the individual elements from the code
        
        // Clear the current canvas
        this.canvas.innerHTML = '';
        
        // Create a temporary container to parse the HTML
        const tempContainer = document.createElement('div');
        tempContainer.innerHTML = `<div class="container">${code}</div>`;
        
        // Find the container div in the parsed HTML
        const container = tempContainer.querySelector('.container');
        if (!container) {
            throw new Error('Could not parse container content');
        }
        
        // Recreate elements from the parsed HTML
        const elements = container.children;
        for (let i = 0; i < elements.length; i++) {
            const element = elements[i];
            
            // Create a new design element
            const newElement = document.createElement('div');
            newElement.className = 'design-element';
            newElement.id = element.id || `element-${Date.now()}-${i}`; // Generate ID if missing
            
            // Copy styles from the style attribute
            if (element.style) {
                newElement.style.cssText = element.style.cssText;
            }
            
            // Copy positional styles specifically
            if (element.style.left) newElement.style.left = element.style.left;
            if (element.style.top) newElement.style.top = element.style.top;
            if (element.style.width) newElement.style.width = element.style.width;
            if (element.style.height) newElement.style.height = element.style.height;
            if (element.style.backgroundColor) newElement.style.backgroundColor = element.style.backgroundColor;
            if (element.style.color) newElement.style.color = element.style.color;
            if (element.style.fontSize) newElement.style.fontSize = element.style.fontSize;
            
            // Copy content
            newElement.innerHTML = element.innerHTML;
            
            // Set theme class
            newElement.classList.add(this.currentTheme + '-theme');
            
            // Add element to canvas
            this.canvas.appendChild(newElement);
            
            // Reapply element behaviors
            this.makeElementDraggable(newElement);
            this.makeElementResizable(newElement);
            this.makeElementSelectable(newElement);
        }
        
        // Reinitialize elements
        this.reinitializeElements();
        this.logToOutput('Canvas updated from code');
    }
    
    groupSelectedElementsInPanel(panelElement) {
        if (!this.selectedElement) {
            alert('Please select elements to group first');
            return;
        }
        
        // Get all selected elements (for now, we'll just use the currently selected element)
        const elementsToGroup = this.canvas.querySelectorAll('.design-element.selected');
        
        if (elementsToGroup.length === 0) {
            alert('Please select elements to group');
            return;
        }
        
        // For simplicity, we'll just log that grouping was requested
        // In a full implementation, this would move elements into the panel
        this.logToOutput(`Grouping ${elementsToGroup.length} elements in panel`);
        alert(`Would group ${elementsToGroup.length} elements in panel in a full implementation`);
    }
    
    bringToFront(element) {
        // Get current z-index or default to 0
        let currentZ = parseInt(element.style.zIndex) || 0;
        element.style.zIndex = currentZ + 1;
        
        // Update the z-index input if it exists
        const zIndexInput = document.getElementById('prop-zindex');
        if (zIndexInput) {
            zIndexInput.value = element.style.zIndex;
        }
        
        this.logToOutput(`Brought element to front (z-index: ${element.style.zIndex})`);
    }
    
    sendToBack(element) {
        // Get current z-index or default to 0
        let currentZ = parseInt(element.style.zIndex) || 0;
        element.style.zIndex = Math.max(0, currentZ - 1); // Don't go below 0
        
        // Update the z-index input if it exists
        const zIndexInput = document.getElementById('prop-zindex');
        if (zIndexInput) {
            zIndexInput.value = element.style.zIndex;
        }
        
        this.logToOutput(`Sent element to back (z-index: ${element.style.zIndex})`);
    }
    
    // Edit menu methods
    cutElement() {
        if (this.selectedElement) {
            this.copiedElement = this.selectedElement.cloneNode(true);
            this.selectedElement.remove();
            this.selectedElement = null;
            this.propertiesPanel.innerHTML = '<p>Select an element to edit its properties</p>';
            this.saveState();
            this.logToOutput('Element cut to clipboard');
        } else {
            this.logToOutput('No element selected to cut');
        }
    }
    
    copyElement() {
        if (this.selectedElement) {
            this.copiedElement = this.selectedElement.cloneNode(true);
            this.logToOutput('Element copied to clipboard');
        } else {
            this.logToOutput('No element selected to copy');
        }
    }
    
    pasteElement() {
        if (this.copiedElement) {
            const newElement = this.copiedElement.cloneNode(true);
            // Generate a new ID
            this.elementCounter++;
            const type = newElement.id.split('-')[0];
            newElement.id = `${type}-${this.elementCounter}`;
            
            // Position it slightly offset from the original
            let left = parseInt(newElement.style.left) || 0;
            let top = parseInt(newElement.style.top) || 0;
            newElement.style.left = (left + 20) + 'px';
            newElement.style.top = (top + 20) + 'px';
            
            this.canvas.appendChild(newElement);
            this.makeElementDraggable(newElement);
            this.makeElementResizable(newElement);
            this.makeElementSelectable(newElement);
            this.saveState();
            this.logToOutput('Element pasted');
        } else {
            this.logToOutput('No element in clipboard to paste');
        }
    }
    
    // View menu methods
    toggleToolbox() {
        const toolbox = document.querySelector('.toolbox');
        toolbox.style.display = toolbox.style.display === 'none' ? 'flex' : 'none';
        this.logToOutput('Toolbox toggled');
    }
    
    toggleProperties() {
        const properties = document.querySelector('.properties');
        properties.style.display = properties.style.display === 'none' ? 'flex' : 'none';
        this.logToOutput('Properties panel toggled');
    }
    
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.error(`Error attempting to enable fullscreen: ${err.message}`);
                this.logToOutput('Failed to enter fullscreen mode');
            });
            this.logToOutput('Entered fullscreen mode');
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
                this.logToOutput('Exited fullscreen mode');
            }
        }
    }
    
    // Tools menu methods
    toggleSnapToGrid() {
        this.snapToGrid = !this.snapToGrid;
        this.logToOutput(`Snap to grid ${this.snapToGrid ? 'enabled' : 'disabled'}`);
        
        // If snap to grid is enabled, snap all existing elements
        if (this.snapToGrid) {
            const elements = this.canvas.querySelectorAll('.design-element');
            elements.forEach(element => {
                this.snapToGridPosition(element);
            });
        }
    }
    
    // Snap element to grid
    snapToGridPosition(element) {
        if (this.snapToGrid) {
            let left = parseInt(element.style.left) || 0;
            let top = parseInt(element.style.top) || 0;
            
            // Round to nearest grid position
            element.style.left = Math.round(left / this.gridSize) * this.gridSize + 'px';
            element.style.top = Math.round(top / this.gridSize) * this.gridSize + 'px';
        }
    }
    
    showAlignTools() {
        // Create alignment tools dialog
        const alignDialog = document.createElement('div');
        alignDialog.innerHTML = `
            <div style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); 
                 background: #2d2d30; border: 1px solid #3f3f46; border-radius: 4px; padding: 20px; 
                 z-index: 10000; min-width: 200px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);">
                <h3 style="margin-top: 0; color: #cccccc;">Alignment Tools</h3>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                    <button id="align-left" style="background: #0078d7; color: white; border: none; padding: 8px; border-radius: 3px; cursor: pointer;">Align Left</button>
                    <button id="align-right" style="background: #0078d7; color: white; border: none; padding: 8px; border-radius: 3px; cursor: pointer;">Align Right</button>
                    <button id="align-top" style="background: #0078d7; color: white; border: none; padding: 8px; border-radius: 3px; cursor: pointer;">Align Top</button>
                    <button id="align-bottom" style="background: #0078d7; color: white; border: none; padding: 8px; border-radius: 3px; cursor: pointer;">Align Bottom</button>
                    <button id="align-center-h" style="background: #0078d7; color: white; border: none; padding: 8px; border-radius: 3px; cursor: pointer;">Center Horizontally</button>
                    <button id="align-center-v" style="background: #0078d7; color: white; border: none; padding: 8px; border-radius: 3px; cursor: pointer;">Center Vertically</button>
                    <button id="distribute-h" style="background: #0078d7; color: white; border: none; padding: 8px; border-radius: 3px; cursor: pointer;">Distribute Horizontally</button>
                    <button id="distribute-v" style="background: #0078d7; color: white; border: none; padding: 8px; border-radius: 3px; cursor: pointer;">Distribute Vertically</button>
                </div>
                <button id="close-align-dialog" style="background: #333337; color: #d4d4d4; border: 1px solid #3f3f46; padding: 8px; border-radius: 3px; cursor: pointer; margin-top: 15px; width: 100%;">Close</button>
            </div>
            <div id="align-dialog-overlay" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0, 0, 0, 0.5); z-index: 9999;"></div>
        `;
        
        document.body.appendChild(alignDialog);
        
        // Add event listeners
        document.getElementById('align-left').addEventListener('click', () => this.alignElements('left'));
        document.getElementById('align-right').addEventListener('click', () => this.alignElements('right'));
        document.getElementById('align-top').addEventListener('click', () => this.alignElements('top'));
        document.getElementById('align-bottom').addEventListener('click', () => this.alignElements('bottom'));
        document.getElementById('align-center-h').addEventListener('click', () => this.alignElements('center-h'));
        document.getElementById('align-center-v').addEventListener('click', () => this.alignElements('center-v'));
        document.getElementById('distribute-h').addEventListener('click', () => this.distributeElements('horizontal'));
        document.getElementById('distribute-v').addEventListener('click', () => this.distributeElements('vertical'));
        document.getElementById('close-align-dialog').addEventListener('click', () => {
            document.body.removeChild(alignDialog);
        });
        
        this.logToOutput('Alignment tools dialog opened');
    }
    
    // Alignment functions
    alignElements(direction) {
        const selectedElements = this.canvas.querySelectorAll('.design-element.selected');
        
        if (selectedElements.length < 2) {
            alert('Please select at least 2 elements to align');
            return;
        }
        
        // Get reference position (first selected element)
        const referenceElement = selectedElements[0];
        const refRect = referenceElement.getBoundingClientRect();
        const canvasRect = this.canvas.getBoundingClientRect();
        
        const refLeft = refRect.left - canvasRect.left;
        const refTop = refRect.top - canvasRect.top;
        const refRight = refLeft + refRect.width;
        const refBottom = refTop + refRect.height;
        
        // Align all selected elements
        selectedElements.forEach((element, index) => {
            if (index === 0) return; // Skip reference element
            
            const elementRect = element.getBoundingClientRect();
            const elementWidth = elementRect.width;
            const elementHeight = elementRect.height;
            
            switch (direction) {
                case 'left':
                    element.style.left = refLeft + 'px';
                    break;
                case 'right':
                    element.style.left = (refRight - elementWidth) + 'px';
                    break;
                case 'top':
                    element.style.top = refTop + 'px';
                    break;
                case 'bottom':
                    element.style.top = (refBottom - elementHeight) + 'px';
                    break;
                case 'center-h':
                    element.style.left = (refLeft + (refRect.width - elementWidth) / 2) + 'px';
                    break;
                case 'center-v':
                    element.style.top = (refTop + (refRect.height - elementHeight) / 2) + 'px';
                    break;
            }
        });
        
        this.saveState();
        this.logToOutput(`Aligned ${selectedElements.length} elements to ${direction}`);
    }
    
    // Distribution functions
    distributeElements(direction) {
        const selectedElements = this.canvas.querySelectorAll('.design-element.selected');
        
        if (selectedElements.length < 3) {
            alert('Please select at least 3 elements to distribute');
            return;
        }
        
        // Sort elements by position
        const elementsArray = Array.from(selectedElements);
        
        if (direction === 'horizontal') {
            elementsArray.sort((a, b) => {
                const aLeft = parseInt(a.style.left) || 0;
                const bLeft = parseInt(b.style.left) || 0;
                return aLeft - bLeft;
            });
            
            // Get first and last elements
            const firstElement = elementsArray[0];
            const lastElement = elementsArray[elementsArray.length - 1];
            
            const firstLeft = parseInt(firstElement.style.left) || 0;
            const firstWidth = firstElement.getBoundingClientRect().width;
            const lastLeft = parseInt(lastElement.style.left) || 0;
            const lastWidth = lastElement.getBoundingClientRect().width;
            
            // Calculate total space and spacing
            const totalSpace = (lastLeft + lastWidth) - firstLeft;
            const totalElementsWidth = elementsArray.reduce((sum, element) => {
                return sum + element.getBoundingClientRect().width;
            }, 0);
            
            const spacing = (totalSpace - totalElementsWidth) / (elementsArray.length - 1);
            
            // Position elements
            let currentLeft = firstLeft + firstWidth + spacing;
            for (let i = 1; i < elementsArray.length - 1; i++) {
                elementsArray[i].style.left = currentLeft + 'px';
                currentLeft += elementsArray[i].getBoundingClientRect().width + spacing;
            }
        } else {
            elementsArray.sort((a, b) => {
                const aTop = parseInt(a.style.top) || 0;
                const bTop = parseInt(b.style.top) || 0;
                return aTop - bTop;
            });
            
            // Get first and last elements
            const firstElement = elementsArray[0];
            const lastElement = elementsArray[elementsArray.length - 1];
            
            const firstTop = parseInt(firstElement.style.top) || 0;
            const firstHeight = firstElement.getBoundingClientRect().height;
            const lastTop = parseInt(lastElement.style.top) || 0;
            const lastHeight = lastElement.getBoundingClientRect().height;
            
            // Calculate total space and spacing
            const totalSpace = (lastTop + lastHeight) - firstTop;
            const totalElementsHeight = elementsArray.reduce((sum, element) => {
                return sum + element.getBoundingClientRect().height;
            }, 0);
            
            const spacing = (totalSpace - totalElementsHeight) / (elementsArray.length - 1);
            
            // Position elements
            let currentTop = firstTop + firstHeight + spacing;
            for (let i = 1; i < elementsArray.length - 1; i++) {
                elementsArray[i].style.top = currentTop + 'px';
                currentTop += elementsArray[i].getBoundingClientRect().height + spacing;
            }
        }
        
        this.saveState();
        this.logToOutput(`Distributed ${selectedElements.length} elements ${direction}ly`);
    }
    
    // Help menu methods
    showDocumentation() {
        this.logToOutput('Documentation would be shown in a full implementation');
        alert('Documentation would be shown here in a full implementation');
    }
    
    showAbout() {
        this.logToOutput('About dialog shown');
        alert('Web UI builder developed by Sakthivel\nFull-Stack Developer\nsakthi21a34@gmail.com');
    }
    
    // Toggle between dark and light themes
    toggleTheme() {
        if (this.currentTheme === 'dark') {
            this.setTheme('light');
        } else {
            this.setTheme('dark');
        }
    }
    
    // Theme switching
    setTheme(theme) {
        if (this.currentTheme === theme) return; // Already using this theme
        
        this.currentTheme = theme;
        
        if (theme === 'dark') {
            // Update body theme
            document.body.classList.remove('light-theme');
            document.body.classList.add('dark-theme');
            
            // Update menu bar theme
            document.querySelector('.menubar').classList.remove('light-theme');
            document.querySelector('.menubar').classList.add('dark-theme');
            
            // Update menu dropdowns
            const dropdowns = document.querySelectorAll('.menu-dropdown');
            dropdowns.forEach(dropdown => {
                dropdown.classList.remove('light-theme');
                dropdown.classList.add('dark-theme');
            });
            
            // Update menu items
            const menuItems = document.querySelectorAll('.menu-item');
            menuItems.forEach(item => {
                item.classList.remove('light-theme');
                item.classList.add('dark-theme');
            });
            
            // Update panels
            const panels = document.querySelectorAll('.panel');
            panels.forEach(panel => {
                panel.classList.remove('light-theme');
                panel.classList.add('dark-theme');
            });
            
            // Update components
            const components = document.querySelectorAll('.component');
            components.forEach(component => {
                component.classList.remove('light-theme');
                component.classList.add('dark-theme');
            });
            
            // Update canvas area
            this.canvas.parentElement.classList.remove('light-theme');
            this.canvas.parentElement.classList.add('dark-theme');
            
            // Update design elements
            const designElements = document.querySelectorAll('.design-element');
            designElements.forEach(element => {
                element.classList.remove('light-theme');
                element.classList.add('dark-theme');
            });
            
            this.logToOutput('Switched to dark theme');
        } else {
            // Update body theme
            document.body.classList.remove('dark-theme');
            document.body.classList.add('light-theme');
            
            // Update menu bar theme
            document.querySelector('.menubar').classList.remove('dark-theme');
            document.querySelector('.menubar').classList.add('light-theme');
            
            // Update menu dropdowns
            const dropdowns = document.querySelectorAll('.menu-dropdown');
            dropdowns.forEach(dropdown => {
                dropdown.classList.remove('dark-theme');
                dropdown.classList.add('light-theme');
            });
            
            // Update menu items
            const menuItems = document.querySelectorAll('.menu-item');
            menuItems.forEach(item => {
                item.classList.remove('dark-theme');
                item.classList.add('light-theme');
            });
            
            // Update panels
            const panels = document.querySelectorAll('.panel');
            panels.forEach(panel => {
                panel.classList.remove('dark-theme');
                panel.classList.add('light-theme');
            });
            
            // Update components
            const components = document.querySelectorAll('.component');
            components.forEach(component => {
                component.classList.remove('dark-theme');
                component.classList.add('light-theme');
            });
            
            // Update canvas area
            this.canvas.parentElement.classList.remove('dark-theme');
            this.canvas.parentElement.classList.add('light-theme');
            
            // Update design elements
            const designElements = document.querySelectorAll('.design-element');
            designElements.forEach(element => {
                element.classList.remove('dark-theme');
                element.classList.add('light-theme');
            });
            
            this.logToOutput('Switched to light theme');
        }
    }

    reinitializeElements() {
        // Reattach event listeners to elements after undo/redo
        const elements = this.canvas.querySelectorAll('.design-element');
        elements.forEach(element => {
            // Ensure theme class is set
            if (!element.classList.contains('dark-theme') && !element.classList.contains('light-theme')) {
                element.classList.add(this.currentTheme + '-theme');
            }
            
            this.makeElementDraggable(element);
            this.makeElementResizable(element);
            this.makeElementSelectable(element);
            
            element.addEventListener('click', (e) => {
                e.stopPropagation();
                this.selectElement(element);
            });
        });
        
        // Clear selection
        this.selectedElement = null;
    }

    addHorrorEffects(element) {
        // No animation effects to prevent shaking
    }

    copyToClipboard() {
        const code = this.generateCodeString();
        
        if (navigator.clipboard) {
            navigator.clipboard.writeText(code).then(() => {
                alert('Code copied to clipboard!');
            }).catch(err => {
                console.error('Failed to copy: ', err);
                this.fallbackCopyTextToClipboard(code);
            });
        } else {
            this.fallbackCopyTextToClipboard(code);
        }
    }
    
    fallbackCopyTextToClipboard(text) {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        
        // Avoid scrolling to bottom
        textArea.style.top = "0";
        textArea.style.left = "0";
        textArea.style.position = "fixed";
        
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
            const successful = document.execCommand('copy');
            if (successful) {
                alert('Code copied to clipboard!');
            } else {
                alert('Failed to copy code');
            }
        } catch (err) {
            console.error('Fallback: Oops, unable to copy', err);
            alert('Failed to copy code');
        }
        
        document.body.removeChild(textArea);
    }
    
    generateCodeString() {
        let html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Generated UI</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #1e1e1e;
            color: #d4d4d4;
        }
        .container {
            position: relative;
            min-height: 500px;
            border: 1px solid #3f3f46;
            background-color: #2d2d30;
        }\n`;
        
        const elements = this.canvas.querySelectorAll('.design-element');
        elements.forEach(element => {
            const id = element.id;
            const type = id.split('-')[0];
            const rect = element.getBoundingClientRect();
            const canvasRect = this.canvas.getBoundingClientRect();
            const left = rect.left - canvasRect.left;
            const top = rect.top - canvasRect.top;
            
            html += `        #${id} {
            position: absolute;
            left: ${left}px;
            top: ${top}px;
            width: ${element.style.width};
            height: ${element.style.height};
            background-color: ${element.style.backgroundColor};
            color: ${element.style.color};
            font-size: ${window.getComputedStyle(element).fontSize};
        }\n`;
        });
        
        html += `    </style>
</head>
<body>
    <div class="container">\n`;
        
        elements.forEach(element => {
            const id = element.id;
            const type = id.split('-')[0];
            
            switch (type) {
                case 'button':
                    html += `        <button id="${id}">${element.textContent}</button>\n`;
                    break;
                case 'textbox':
                    html += `        <div id="${id}">${element.textContent}</div>\n`;
                    break;
                case 'label':
                    html += `        <div id="${id}">${element.textContent}</div>\n`;
                    break;
                case 'checkbox':
                    html += `        <div id="${id}">${element.innerHTML}</div>\n`;
                    break;
                case 'radio':
                    html += `        <div id="${id}">${element.innerHTML}</div>\n`;
                    break;
                case 'input':
                    const input = element.querySelector('input');
                    html += `        <input type="text" id="${id}" value="${input.value}" style="position: absolute; left: ${element.style.left}; top: ${element.style.top}; width: ${element.style.width}; height: ${element.style.height}; background: ${input.style.background}; color: ${input.style.color}; border: ${input.style.border}; padding: ${input.style.padding};">\n`;
                    break;
                case 'textarea':
                    const textarea = element.querySelector('textarea');
                    html += `        <textarea id="${id}" style="position: absolute; left: ${element.style.left}; top: ${element.style.top}; width: ${element.style.width}; height: ${element.style.height}; background: ${textarea.style.background}; color: ${textarea.style.color}; border: ${textarea.style.border}; padding: ${textarea.style.padding};">${textarea.value}</textarea>\n`;
                    break;
                case 'select':
                    const select = element.querySelector('select');
                    html += `        <select id="${id}" style="position: absolute; left: ${element.style.left}; top: ${element.style.top}; width: ${element.style.width}; height: ${element.style.height}; background: ${select.style.background}; color: ${select.style.color}; border: ${select.style.border}; padding: ${select.style.padding};">${select.innerHTML}</select>\n`;
                    break;
                case 'image':
                    html += `        <div id="${id}" style="position: absolute; left: ${element.style.left}; top: ${element.style.top}; width: ${element.style.width}; height: ${element.style.height}; background: #333337; border: 1px dashed #3f3f46; display: flex; align-items: center; justify-content: center; color: #d4d4d4;">Image</div>\n`;
                    break;
                case 'panel':
                    html += `        <div id="${id}" style="position: absolute; left: ${element.style.left}; top: ${element.style.top}; width: ${element.style.width}; height: ${element.style.height}; background: #333337; border: 1px solid #3f3f46; padding: 10px;">Panel</div>\n`;
                    break;
                case 'divider':
                    html += `        <hr id="${id}" style="position: absolute; left: ${element.style.left}; top: ${element.style.top}; width: ${element.style.width}; border: 1px solid #3f3f46; margin: 5px 0;">\n`;
                    break;
                case 'link':
                    const link = element.querySelector('a');
                    html += `        <a id="${id}" href="${link.href}" style="position: absolute; left: ${element.style.left}; top: ${element.style.top}; width: ${element.style.width}; height: ${element.style.height}; color: #0078d7; text-decoration: underline;">${link.textContent}</a>\n`;
                    break;
            }
        });
        
        html += `    </div>
</body>
</html>`;
        
        return html;
    }
    
    generateCode() {
        const html = this.generateCodeString();
        
        // Create a blob and download
        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'generated-ui.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        // Also show in alert for easy copying
        alert('Code generated! Check your downloads folder for the HTML file. You can also copy the code from the console.');
        console.log(html);
    }
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const designer = new UIDesigner();
    // Set up menu event listeners after DOM is loaded
    designer.setupMenuEventListeners();
});