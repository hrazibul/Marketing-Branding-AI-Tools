
import React, { useState, useMemo, useCallback } from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleGenAI } from '@google/genai';
import { marked } from 'https://cdn.jsdelivr.net/npm/marked/lib/marked.esm.js';
import { jsPDF } from 'https://esm.sh/jspdf@2.5.1';
import html2canvas from 'https://esm.sh/html2canvas@1.4.1';

const safeMarked = (text) => {
    try {
        return marked(text || '');
    } catch (e) {
        console.error("Markdown parsing error:", e);
        return text || '';
    }
};

const generatePDF = async (elementId, fileName) => {
    const element = document.getElementById(elementId);
    if (!element) return;

    try {
        const canvas = await html2canvas(element, {
            scale: 2,
            useCORS: true,
            logging: false
        });
        
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const imgWidth = pdfWidth;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        let heightLeft = imgHeight;
        let position = 0;

        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight;

        while (heightLeft >= 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pdfHeight;
        }

        pdf.save(`${fileName}.pdf`);
    } catch (error) {
        console.error("Error generating PDF:", error);
        alert("Failed to generate PDF. Please try again.");
    }
};

const Tooltip = ({ text }) => {
    if (!text) return null;
    return (
        <div className="tooltip">
            <span className="tooltip-icon">?</span>
            <span className="tooltip-text">{text}</span>
        </div>
    );
};

const brandQuizQuestions = [
    { id: 'brandName', question: "What is your Brand or Company name?", type: 'text', tooltip: "Your official brand name that customers will see." },
    { id: 'customerPain', question: "What are the customer pain that you are trying to solve?", type: 'textarea', tooltip: "Describe the primary problem, challenge, or frustration your target customers face." },
    { id: 'whySolve', question: "Why do you want to solve this pain?", type: 'textarea', maxLength: 100, tooltip: "Explain your personal or business motivation behind solving this specific problem." },
    { id: 'skillsets', question: "What are your deep Skillsets & mastery to solve this pain?", type: 'textarea', tooltip: "List your key skills, expertise, and experience that make you qualified to solve this pain point." },
    { id: 'excitingTopics', question: "What topics or activities excite you the most? (Choose up to 2)", type: 'checkbox', limit: 2, options: ["Creativity (e.g., art, design, writing)", "Technology (e.g., gaming, coding, gadgets)", "Community (e.g., connecting people, social causes)", "Health and wellness (e.g., fitness, nutrition, mental health)", "Strategy (e.g., planning, analytical thinking)", "Education (e.g., teaching, sharing knowledge)"], tooltip: "Select the general areas that you are most passionate about." },
    { id: 'lifeMission', question: "If you could dedicate your life to one mission, what would it be?", type: 'radio', options: ["Empowering creativity in others", "Innovating new technology or experiences", "Building a strong and supportive community", "Improving people's physical and mental well-being", "Sharing knowledge and spreading awareness", "Solving societal challenges"], tooltip: "Choose the option that best represents your ultimate long-term goal or purpose." },
    { id: 'enjoyCreating', question: "What do you enjoy creating or building?", type: 'radio', options: ["Art, stories, or designs", "Apps, software, or innovative tools", "Community events or social spaces", "Programs or products that improve well-being", "Systemize solutions or strategical products", "Educational content, courses, or workshops"], tooltip: "What kind of tangible or intangible things do you love to bring into the world?" },
    { id: 'problemSolving', question: "What problem do you feel most drawn to solving?", type: 'radio', options: ["Creating art, writing, or designs", "Experimenting with technology or new tools", "Planning and hosting events", "Helping others achieve personal growth", "Researching and sharing knowledge", "Building system, structural solutions"], tooltip: "Which type of challenge naturally attracts your attention and skills?" },
    { id: 'passionateServing', question: "Who do you feel most passionate about serving?", type: 'radio', options: ["Aspiring entrepreneurs", "Underserved communities", "Creative individuals", "Busy families or professionals", "Young learners and students"], tooltip: "Select the group of people you are most excited to help and support." },
    { id: 'energizingWork', question: "What kind of work energizes you?", type: 'radio', options: ["Creating art, writing, or designs", "Experimenting with technology or new tools", "Planning and hosting events", "Helping others achieve personal growth", "Researching and sharing knowledge", "Building system, structural solutions"], tooltip: "What activities give you energy and make you feel engaged and motivated?" },
    { id: 'challengeApproach', question: "How do you typically approach challenges?", type: 'radio', options: ["With creativity and out-of-the-box thinking", "By analyzing and testing solutions", "By bringing people together to brainstorm", "By focusing on empathy and understanding others", "By researching and educating myself"], tooltip: "What is your default method for tackling a difficult problem?" },
    { id: 'proudAchievements', question: "What personal achievements are you most proud of?", type: 'radio', options: ["Paying off personal debt", "Saving up for a major goal", "Starting a small business or side hustle", "Helping someone in need", "Starting a family", "Learning a new valuable skill"], tooltip: "This helps understand what you value and consider a success." },
    { id: 'feedbackReceived', question: "What type of feedback do you often receive?", type: 'radio', options: ["People appreciate how clearly I explain things.", "Others see me as a helpful and empathetic guide.", "People value my ability to connect and inspire.", "I'm known for my technical expertise.", "People appreciate my creativity and vision."], tooltip: "Think about compliments you've received from colleagues, clients, or friends." },
    { id: 'transformationOffered', question: "What kind of transformation do you want to offer others?", type: 'radio', options: ["Helping them unlock their true potential", "Providing cutting-edge, life-enhancing tools", "Bringing people closer together", "Improving their health and happiness", "Expanding their knowledge and confidence"], tooltip: "What is the ultimate positive change your customers will experience?" },
    { id: 'motivation', question: "What motivates you to keep going in tough times?", type: 'radio', options: ["The opportunity to create something beautiful", "The joy of learning and sharing knowledge", "The desire to solve problems and innovate", "Knowing I can make a positive difference in people's lives", "The belief in building something meaningful with others"], tooltip: "What is your internal driver that pushes you through difficulties?" },
    { id: 'futureVision', question: "What kind of future do you envision for yourself?", type: 'radio', options: ["Being recognized as a creative force", "Being at the forefront of technological innovation", "Leading a thriving community", "Being a trusted source for well-being and growth", "Being acknowledged in entrepreneurship field", "Being known as an expert and educator"], tooltip: "How do you want to be seen or known in the future?" },
    { id: 'dreamEnvironment', question: "What's your dream work environment?", type: 'radio', options: ["A studio filled with inspiration", "A lab buzzing with innovation", "A space for collaboration and connection", "A peaceful space for healing and growth", "A library, classroom, or research hub"], tooltip: "Describe the physical or metaphorical space where you do your best work." },
    { id: 'successMeasure', question: "How do you measure success?", type: 'radio', options: ["By the beauty of what I create", "By the innovation or functionality of my products/services", "By the strength of the community I build", "By the well-being I bring to others", "By the knowledge and value I share"], tooltip: "What is your primary indicator that you are succeeding in your work?" },
    { id: 'personality', question: "How would you describe your personality?", type: 'radio', options: ["Bold and expressive", "Analytical and curious", "Thoughtful and intellectual", "Passionate and committed", "Calm and empathetic", "Warm and welcoming"], tooltip: "Choose the traits that best reflect your core personality." },
    { id: 'brandFeel', question: "How do you want your brand to make people feel?", type: 'radio', options: ["Inspired and creative", "Excited and forward-thinking", "Connected and included", "Relaxed and reassured", "Motivated to make a difference", "Empowered and informed"], tooltip: "What is the primary emotion you want customers to associate with your brand?" },
    { id: 'brandTone', question: "What kind of tone best reflects your brand?", type: 'radio', options: ["Professional and knowledgeable", "Playful and fun", "Sleek and innovative", "Passionate and energetic", "Gentle and caring", "Friendly and inclusive"], tooltip: "Select the communication style that best fits your brand's personality." },
    { id: 'brandRole', question: "What role do you want your brand to play in people's lives?", type: 'radio', options: ["A source of inspiration and creativity", "A guide to cutting-edge solutions", "A connector and community builder", "A supportive partner in growth", "A leader in transformation", "A trusted source of knowledge"], tooltip: "What is the functional or emotional job your brand does for its customers?" },
    { id: 'brandVibe', question: "What's the vibe of your ideal brand?", type: 'radio', options: ["Thoughtful and educational", "Quirky and artistic", "Bold and transformation-driven", "Futuristic and cutting-edge", "Friendly and relatable", "Soothing and uplifting"], tooltip: "What is the overall atmosphere or feeling your brand should convey?" },
    { id: 'uniqueStrengths', question: "What unique strengths do you bring to the table?", type: 'radio', options: ["Strong interpersonal skills", "Analytical mindset", "Passion for learning", "Adaptability and resilience", "Creative thinking"], tooltip: "What are your most powerful personal or professional assets?" },
    { id: 'dreamProduct', question: "What's your dream product or service to offer?", type: 'radio', options: ["Educational resources or workshops", "Strategical products or services", "Tools for health and self-improvement", "Community-driven programs or services", "Innovative tech solutions", "Unique designs or experiences"], tooltip: "If you could offer anything, what would be your flagship product or service?" },
    { id: 'problemSolvingBetter', question: "What problem can you solve better than most people?", type: 'radio', options: ["Making things more beautiful", "Teaching or simplifying complex topics", "Solving complex challenges", "Supporting well-being and growth", "Creating a sense of belonging"], tooltip: "In which area do you have a unique advantage or perspective?" },
    { id: 'differentiator', question: "What's your biggest differentiator?", type: 'radio', options: ["A unique combination of creativity and analytical thinking", "Exceptional ability to build trust and connect with others", "Consistent follow-through and reliability", "Deep expertise in a niche area", "Adaptability and quick learning"], tooltip: "What is the single biggest thing that sets you apart from others?" },
    { id: 'workImportance', question: "What's most important to you in your work?", type: 'radio', options: ["Expressing yourself", "Sharing knowledge", "Helping others improve their lives", "Solving problems and innovating", "Building relationships and community"], tooltip: "What is your core value when it comes to your professional life?" },
    { id: 'productEnvision', question: "What type of product/service do you envision?", type: 'radio', options: ["Physical products", "Digital tools or software", "Educational courses", "Events or gatherings", "Systemized solutions", "Wellness programs"], tooltip: "What form will your main offer take?" },
    { id: 'creativityInspiration', question: "What inspires your creativity the most?", type: 'radio', options: ["Books and research", "Nature and tranquility", "Personal growth stories", "Community connections", "Art and design", "Technology and innovation"], tooltip: "Where do you find your best ideas and motivation?" },
    { id: 'idealCustomers', question: "How would you describe your ideal customers?", type: 'radio', options: ["Goal-oriented individuals", "Eco-conscious consumers", "Tech-savvy early adopters", "Community-focused people", "Busy, time-strapped individuals"], tooltip: "What type of person is the perfect fit for your offer?" },
    { id: 'idealWorkday', question: "If you were to describe your ideal workday, what would it look like?", type: 'radio', options: ["Immersing myself in creative projects and brainstorming new ideas", "Diving into research, learning, and sharing valuable insights", "Building, testing, and refining systems or tools to solve problems", "Presenting bold ideas or strategies to create exciting opportunities", "Interacting with people and fostering meaningful conversations", "Coaching, mentoring, or directly helping others reach their potential"], tooltip: "This helps define the day-to-day work that aligns with your passion." },
    { id: 'legacy', question: "What type of legacy do you want to leave behind?", type: 'radio', options: ["Inspiring others to think creatively and outside the box", "Building a long-lasting brand or solution people admire", "Developing innovations that changed how people live or work", "Transforming the way people view their personal potential", "Empowering others with knowledge and tools to achieve their goals", "Creating a tight-knit community or culture people feel proud to join"], tooltip: "What lasting impact do you want to have on the world?" },
    { id: 'anythingElse', question: "Anything else you want to share?", type: 'textarea', tooltip: "Add any other details, thoughts, or context you think is important for defining your brand." },
    { id: 'productLines', question: "What are your Product lines?", type: 'textarea', tooltip: "List your current or planned products or services." }
];

const initialBrandFormData = brandQuizQuestions.reduce((acc, q) => {
    if (q.type === 'checkbox') {
        acc[q.id] = [];
    } else {
        acc[q.id] = '';
    }
    return acc;
}, {});

const BrandIdentityBot = ({ onBack, apiKey }) => {
    const [formData, setFormData] = useState(initialBrandFormData);
    const [result, setResult] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showInput, setShowInput] = useState(false);
    const [copied, setCopied] = useState(false);
    const quizQuestions = brandQuizQuestions;

    const progress = useMemo(() => {
        const answered = Object.values(formData).filter(value => {
            if (Array.isArray(value)) return value.length > 0;
            return value !== '';
        }).length;
        return (answered / quizQuestions.length) * 100;
    }, [formData]);

    const handleChange = useCallback((e) => {
        const { name, value, type, checked } = e.target;
        const question = quizQuestions.find(q => q.id === name);

        if (type === 'checkbox') {
            const currentValues = formData[name] || [];
            if (checked) {
                if (question.limit && currentValues.length >= question.limit) {
                    return; 
                }
                setFormData(prev => ({ ...prev, [name]: [...currentValues, value] }));
            } else {
                setFormData(prev => ({ ...prev, [name]: currentValues.filter(v => v !== value) }));
            }
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    }, [formData]);
    
    const handleClear = () => {
        setFormData(initialBrandFormData);
        setResult('');
        setError('');
        setShowInput(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setResult('');

        const prompt = `
            **Goal:**
            Act as a World-Class Brand Strategist. Analyze the user inputs to craft a distinct, memorable, and strategic Brand Identity System. This is not just a list of details, but the "Soul" of the company.

            **Context (auto-filled from form submissions):**
            ${quizQuestions.map(q => {
                const answer = formData[q.id];
                const formattedAnswer = Array.isArray(answer) ? (answer.length > 0 ? answer.join(', ') : 'Not provided') : (answer || 'Not provided');
                return `${q.question}: ${formattedAnswer}`;
            }).join('\n')}
            
            **Intent:**
            To synthesize a cohesive brand personality. You must identify the brand's **Archetype** (e.g., The Creator, The Hero, The Sage), define its strategic direction, and write a compelling narrative that connects the mission to the customer's desires.
            
            **Instructions:**
            1.  **Analyze Deeply:** Look for patterns in the "Passion," "Skillsets," and "Transformation" answers to find the true core of the brand.
            2.  **Define the Archetype:** Based on the tone and mission, assign a primary Brand Archetype and explain why.
            3.  **Craft the Narrative:** Write a Mission and Vision that are inspiring, not boring.
            4.  **Format:** Use the structured format below with clean Markdown.
            
            **📊 Presentation Format (Strictly Follow):**

            ### 1. Brand Core & Strategy
            *   **Business Name:** [Name]
            *   **Industry Category:** [Specific Niche/Industry]
            *   **Brand Archetype:** [e.g., "The Creator" or "The Caregiver"] - *[Brief explanation why]*
            *   **Brand Essence:** [One powerful word or phrase that describes the brand, e.g., "Empowerment" or "Innovation"]

            ### 2. The Strategic Foundation
            *   **Mission Statement (The "What" & "How"):**
                [An active, powerful statement about what the brand does every day to make a difference.]
            *   **Vision Statement (The "Why" & Future):**
                [An aspirational view of the future world this brand helps create.]
            *   **Core Values:**
                *   **[Value 1]:** [Brief definition of what this means for the brand]
                *   **[Value 2]:** [Brief definition]
                *   **[Value 3]:** [Brief definition]
                *   **[Value 4]:** [Brief definition]

            ### 3. Brand Personality & Voice
            *   **Brand Tone:** [e.g., Professional yet Approachable, Bold and Energetic]
            *   **Unique Selling Proposition (USP):** [The single most compelling reason to choose this brand over others.]
            *   **Passion & Obsession:** [What drives the brand internally.]

            ### 4. The Customer Transformation
            *   **From (Current State):** [Customer's pain/frustration before using the brand]
            *   **To (Desired State):** [Customer's relief/success after using the brand]

            ### 5. Brand Story Summary
            [A short, compelling paragraph (3-4 sentences) that weaves the mission, the problem solved, and the unique approach into a cohesive story.]
        `;

        try {
            const ai = new GoogleGenAI({ apiKey: apiKey });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });
            setResult(response.text);
        } catch (e) {
            if (e instanceof Error) {
                setError(`Error: ${e.message}`);
            } else {
                setError('An unknown error occurred.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = () => {
        if(result) {
            const textToCopy = showInput 
              ? quizQuestions.map(q => `${q.question}\n${Array.isArray(formData[q.id]) ? formData[q.id].join(', ') : formData[q.id]}`).join('\n\n')
              : result;
            navigator.clipboard.writeText(textToCopy);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const handleShare = async () => {
        if (navigator.share && result) {
            try {
                await navigator.share({
                    title: 'My Brand Identity',
                    text: result,
                });
            } catch (error) {
                console.error('Error sharing:', error);
            }
        }
    };

    const renderInputSummary = () => (
        <div className="input-summary">
            <h3>Total Input Data</h3>
            <ul>
                {quizQuestions.map(q => {
                     const answer = formData[q.id];
                     if (!answer || (Array.isArray(answer) && answer.length === 0)) return null;
                     return (
                         <li key={q.id}>
                             <strong>{q.question}</strong>
                             <p>{Array.isArray(answer) ? answer.join(', ') : answer}</p>
                         </li>
                     )
                })}
            </ul>
        </div>
    );
    
    return (
      <div className="container brand-identity-container">
        <button onClick={onBack} className="back-button-quiz">← Back to Tools</button>
        <header>
          <h1>Brand Identity Quiz Bot</h1>
          <p>Create Your Details Business Identity Through Answering The Quizes</p>
        </header>

        <div className="progress-bar-container">
          <div className="progress-bar" style={{ width: `${progress}%` }}></div>
          <span>{Math.round(progress)}% Complete</span>
        </div>

        {!result && (
            <form onSubmit={handleSubmit}>
                {quizQuestions.map((q) => (
                  <div className="form-group" key={q.id}>
                    <label htmlFor={q.id}>{q.question}<Tooltip text={q.tooltip} /></label>
                    {q.type === 'text' && <input type="text" id={q.id} name={q.id} value={formData[q.id]} onChange={handleChange} required />}
                    {q.type === 'textarea' && (
                        <div className="textarea-wrapper">
                            <textarea id={q.id} name={q.id} value={formData[q.id]} onChange={handleChange} rows={4} maxLength={q.maxLength} required />
                            {q.maxLength && <span className="char-counter">{formData[q.id].length}/{q.maxLength}</span>}
                        </div>
                    )}
                    {q.type === 'radio' && (
                      <div className="radio-group">
                        {q.options.map((option, index) => (
                          <label key={index} className="radio-label">
                            <input type="radio" name={q.id} value={option} checked={formData[q.id] === option} onChange={handleChange} required />
                            <span>{option}</span>
                          </label>
                        ))}
                      </div>
                    )}
                    {q.type === 'checkbox' && (
                      <div className="checkbox-group">
                        {q.options.map((option, index) => (
                          <label key={index} className="checkbox-label">
                            <input type="checkbox" name={q.id} value={option} checked={(formData[q.id] || []).includes(option)} onChange={handleChange} />
                            <span>{option}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <div className="form-actions">
                    <button type="submit" disabled={loading}>{loading ? 'Generating...' : 'Submit'}</button>
                    <button type="button" onClick={handleClear} className="clear-btn">Clear form</button>
                </div>
            </form>
        )}

        {error && <p className="error-message">{error}</p>}
        
        {result && (
            <div className="result-section">
                <div className="result-header">
                    <button onClick={() => setShowInput(!showInput)} className="toggle-input-btn">
                        {showInput ? "See Output" : "See Total Input Data"}
                    </button>
                    <button onClick={() => generatePDF('brand-identity-result', 'Brand_Identity')} className="pdf-btn">
                        Download PDF
                    </button>
                    <button onClick={handleCopy} className="copy-btn">
                       {copied ? 'Copied!' : 'Copy'}
                    </button>
                     {navigator.share && (
                        <button onClick={handleShare} className="share-btn">Share</button>
                    )}
                </div>
                <div id="brand-identity-result" className="output-content">
                    {showInput ? renderInputSummary() : (
                        <div dangerouslySetInnerHTML={{ __html: safeMarked(result) }} />
                    )}
                </div>
                 <div className="form-actions result-actions">
                    <button onClick={handleClear}>Start Over</button>
                </div>
            </div>
        )}
      </div>
    );
};

const customerPsychologyQuestions = [
    { id: 'name', question: "Name", type: 'text', tooltip: "Enter your project or brand name for context." },
    { id: 'brandIdentity', question: "Paste your Brand Identity output here:", type: 'textarea', tooltip: "Paste the full output from the Brand Identity Quiz Bot to give the AI context about your brand." },
    { id: 'primaryMission', question: "What is your brand's primary mission?", type: 'radio', options: ["Solve a problem or pain point.", "Inspire or empower people.", "Provide luxury or exclusivity.", "Create joy or entertainment."], tooltip: "What is the core purpose of your brand? What are you trying to achieve for your customers?" },
    { id: 'brandTone', question: "Which of these best describes your brand's tone?", type: 'radio', options: ["Professional and formal.", "Friendly and approachable.", "Bold and edgy.", "Fun and playful."], tooltip: "How does your brand communicate? This influences how customers perceive you." },
    { id: 'emotionalImpact', question: "What emotional impact does your brand aim to create?", type: 'radio', options: ["Trust and confidence.", "Excitement and ambition.", "Comfort and security.", "Joy and delight."], tooltip: "How do you want your customers to FEEL when they interact with your brand?" },
    { id: 'standOut', question: "How does your brand stand out from competitors?", type: 'radio', options: ["Superior quality or performance.", "Unique style or branding.", "Affordable pricing or value.", "A strong connection with customers."], tooltip: "What is your key differentiator in the market?" },
    { id: 'mainStory', question: "What is the main story behind your brand?", type: 'radio', options: ["A personal journey or passion project.", "A solution to a widespread problem.", "A commitment to innovation or creativity.", "A legacy or tradition."], tooltip: "The narrative behind your brand helps build connection and trust." },
    { id: 'userType', question: "Who is most likely to use your product or service?", type: 'radio', options: ["Individuals (e.g., students, professionals).", "Families.", "Small businesses.", "Large organizations."], tooltip: "Select the primary user group for your offerings." },
    { id: 'ageRange', question: "What is the typical age range of your audience?", type: 'radio', options: ["Below 12 Years Old", "12 - 17 Years Old", "18-24 Years Old", "25-34 Years Old", "35-44 Years Old", "45-55 Years Old", "Above 55 Years Old"], tooltip: "This helps in tailoring marketing messages and visuals." },
    { id: 'location', question: "Where is your audience most likely located?", type: 'radio', options: ["Urban areas.", "Suburban areas.", "Rural areas.", "A mix of all three."], tooltip: "Geographic location can influence lifestyle, needs, and purchasing habits." },
    { id: 'incomeLevel', question: "What is their general income level?", type: 'radio', options: ["Low income.", "Middle income.", "High income.", "Varies widely."], tooltip: "This is crucial for pricing strategies and understanding purchasing power." },
    { id: 'lifeStage', question: "What stage of life is your audience in?", type: 'radio', options: ["Starting out (e.g., students, young professionals).", "Building (e.g., career or family-focused).", "Established (e.g., experienced professionals, families with teens).", "Retired or late-career professionals."], tooltip: "Life stage often dictates priorities, needs, and spending habits." },
    { id: 'motivatesChoice', question: "What motivates your audience to choose a product/service like yours?", type: 'radio', options: ["Solving a specific problem.", "Improving their lifestyle or status.", "Pursuing a hobby or passion.", "Saving time or money."], tooltip: "Understanding the core driver behind their purchase decision is key to effective marketing." },
    { id: 'mainConcerns', question: "What are your audience's main concerns or challenges?", type: 'radio', options: ["Finding something reliable or trustworthy.", "Affording quality products/services.", "Discovering something innovative or unique.", "Making decisions with limited time."], tooltip: "What are the biggest hurdles they face when looking for a solution like yours?" },
    { id: 'importantValues', question: "What values are most important to your audience?", type: 'radio', options: ["Sustainability and ethics.", "Affordability and practicality.", "Innovation and creativity.", "Community and belonging."], tooltip: "Aligning your brand's values with your audience's values builds strong loyalty." },
    { id: 'biggestAspirations', question: "What are your audience's biggest aspirations?", type: 'radio', options: ["Personal growth or success.", "A comfortable and secure life.", "Recognition or social status.", "Happiness and fulfillment."], tooltip: "What are their ultimate goals in life? How can your brand help them get there?" },
    { id: 'lifestyle', question: "What lifestyle best describes your audience?", type: 'radio', options: ["Fast-paced and busy.", "Balanced between work and leisure."], tooltip: "This influences how, when, and where they interact with brands and consume content." },
    { id: 'anythingElse', question: "Anything else you want to share?", type: 'textarea', tooltip: "Add any additional insights or details about your target audience." }
];

const initialPsychologyFormData = customerPsychologyQuestions.reduce((acc, q) => {
    if (q.type === 'checkbox') {
        acc[q.id] = [];
    } else {
        acc[q.id] = '';
    }
    return acc;
}, {});

const CustomerPsychologyBot = ({ onBack, apiKey }) => {
    const [formData, setFormData] = useState(initialPsychologyFormData);
    const [result, setResult] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showInput, setShowInput] = useState(false);
    const [copied, setCopied] = useState(false);
    const quizQuestions = customerPsychologyQuestions;

    const progress = useMemo(() => {
        const answered = Object.values(formData).filter(value => {
            if (Array.isArray(value)) return value.length > 0;
            return value !== '';
        }).length;
        return (answered / quizQuestions.length) * 100;
    }, [formData]);

    const handleChange = useCallback((e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    }, []);

    const handleClear = () => {
        setFormData(initialPsychologyFormData);
        setResult('');
        setError('');
        setShowInput(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setResult('');

        const prompt = `
            **Goal:**
            To analyze quiz answers and generate a comprehensive Customer Psychology Profile. This profile will identify the ideal customer, explain their core motivations, and provide a clear, actionable plan to connect with them.

            **Context:**
            - Brand Identity: ${formData.brandIdentity}
            - Customer Psychology Quiz Answers: {All answers from the form}

            **Intent:**
            To provide a deep, empathetic understanding of the ideal customer, moving beyond basic demographics to uncover their core needs, challenges, and aspirations. The output should synthesize this analysis into a practical marketing and engagement strategy that is easy to understand and implement.

            **Instructions:**
            Analyze the provided brand and customer data to generate a two-part Customer Psychology Profile.
            1.  **Part 1: The Ideal Customer Avatar:**
                *   Create a fictional persona representing the ideal customer. Give them a realistic name.
                *   Write a **Summary** that brings the avatar to life, weaving together their demographic, psychographic, and behavioral traits into a relatable story.
                *   Identify their **Core Needs** (Functional & Emotional) and **Primary Challenges**.
            2.  **Part 2: Strategic Engagement Plan:**
                *   Clearly define the **Best-Match Customer Group** this avatar represents.
                *   Explain **Why They’re a Good Fit**, connecting their lifestyle, interests, and needs to the brand's offering.
                *   Provide a clear plan on **How to Reach Them**, including recommended communication channels, messaging tone, and appealing offer types.
            3.  Use clear, jargon-free language and format the output with markdown as specified below.

            **📊 Presentation Format**

            ### Part 1: The Ideal Customer Avatar: [Avatar's Name]
            ---
            **Avatar Summary:**
            [A short, narrative summary of the avatar, combining their demographics, psychographics, and goals into a relatable story. Make it feel like a real person.]

            **Core Needs & Pains:**
            *   **Needs:** [List 2-3 key functional and emotional needs.]
            *   **Challenges:** [List the top 1-2 struggles the customer faces that the brand can solve.]

            ### Part 2: Strategic Engagement Plan
            ---
            **Best-Match Customer Group:**
            [A concise description of the target group this avatar represents (e.g., "Eco-conscious urban millennials, aged 25-34, with a mid-to-high income level who value sustainability and convenience.")]

            **Why They’re a Good Fit:**
            -   **Lifestyle Connection:** [Explain how the brand fits into their daily routine or life goals.]
            -   **Interest Alignment:** [Explain how the brand's mission or product aligns with their core values and interests.]
            -   **Problem-Solution Fit:** [Explain how the brand directly solves their primary challenges.]

            **How to Reach Them:**
            -   **Channels:** [Suggest the best platforms (e.g., Instagram, LinkedIn, Email Newsletters).]
            -   **Messaging Tone:** [Recommend a specific tone (e.g., "Empathetic and supportive," "Bold and inspiring").]
            -   **Appealing Offers:** [Suggest offer types that would attract them (e.g., "Free trial," "Early-bird discount," "Bundled packages").]
        `;

        try {
            const ai = new GoogleGenAI({ apiKey: apiKey });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });
            setResult(response.text);
        } catch (e) {
            setError(`Error: ${e instanceof Error ? e.message : 'Unknown error'}`);
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = () => {
        if (!result && !showInput) return;
        const textToCopy = showInput 
          ? quizQuestions.map(q => `${q.question}\n${Array.isArray(formData[q.id]) ? formData[q.id].join(', ') : formData[q.id]}`).join('\n\n')
          : result;
        navigator.clipboard.writeText(textToCopy);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const renderInputSummary = () => (
        <div className="input-summary">
            <h3>Total Input Data</h3>
            <ul>
                {quizQuestions.map(q => {
                     const answer = formData[q.id];
                     if (!answer || (Array.isArray(answer) && answer.length === 0)) return null;
                     return (
                         <li key={q.id}>
                             <strong>{q.question}</strong>
                             <p>{Array.isArray(answer) ? answer.join(', ') : answer}</p>
                         </li>
                     )
                })}
            </ul>
        </div>
    );

    return (
        <div className="container brand-identity-container">
            <button onClick={onBack} className="back-button-quiz">← Back to Tools</button>
            <header>
                <h1>Customer Psychology Quiz Bot</h1>
                <p>Uncover your dream customers and what truly drives their decisions!</p>
            </header>
            <div className="progress-bar-container">
                <div className="progress-bar" style={{ width: `${progress}%` }}></div>
                <span>{Math.round(progress)}% Complete</span>
            </div>
            {!result && (
                <form onSubmit={handleSubmit}>
                    {quizQuestions.map((q) => (
                        <div className="form-group" key={q.id}>
                            <label htmlFor={q.id}>{q.question}<Tooltip text={q.tooltip} /></label>
                            {q.type === 'text' && <input type="text" id={q.id} name={q.id} value={formData[q.id]} onChange={handleChange} required />}
                            {q.type === 'textarea' && <textarea id={q.id} name={q.id} value={formData[q.id]} onChange={handleChange} rows={5} required />}
                            {q.type === 'radio' && (
                                <div className="radio-group">
                                    {q.options.map((option, index) => (
                                        <label key={index} className="radio-label">
                                            <input type="radio" name={q.id} value={option} checked={formData[q.id] === option} onChange={handleChange} required />
                                            <span>{option}</span>
                                        </label>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                    <div className="form-actions">
                        <button type="submit" disabled={loading}>{loading ? 'Generating...' : 'Submit'}</button>
                        <button type="button" onClick={handleClear} className="clear-btn">Clear form</button>
                    </div>
                </form>
            )}
            {error && <p className="error-message">{error}</p>}
            {result && (
                <div className="result-section">
                     <div className="result-header">
                        <button onClick={() => setShowInput(!showInput)} className="toggle-input-btn">
                            {showInput ? "See Output" : "See Total Input Data"}
                        </button>
                        <button onClick={() => generatePDF('customer-psychology-result', 'Customer_Psychology')} className="pdf-btn">
                            Download PDF
                        </button>
                        <button onClick={handleCopy} className="copy-btn">
                           {copied ? 'Copied!' : 'Copy'}
                        </button>
                    </div>
                    <div id="customer-psychology-result" className="output-content">
                        {showInput ? renderInputSummary() : (
                            <div dangerouslySetInnerHTML={{ __html: safeMarked(result) }} />
                        )}
                    </div>
                    <div className="form-actions result-actions">
                        <button onClick={handleClear}>Start Over</button>
                    </div>
                </div>
            )}
        </div>
    );
};

const MultiSelectCreatable = ({ label, name, values, onChange, options, required, tooltip }) => {
    const [inputValue, setInputValue] = useState('');

    const addValue = (value) => {
        const trimmedValue = value.trim();
        if (trimmedValue && !values.includes(trimmedValue)) {
            onChange(name, [...values, trimmedValue]);
        }
        setInputValue('');
    };
    
    const handleInputChange = (e) => {
        const value = e.target.value;
        setInputValue(value);
        if (options.includes(value)) {
            addValue(value);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addValue(e.target.value);
        }
    };
    
    const removeValue = (valueToRemove) => {
        onChange(name, values.filter(v => v !== valueToRemove));
    };

    return (
        <div className="form-group">
            <label htmlFor={`${name}-input`}>{label}* <Tooltip text={tooltip} /></label>
            <div className="multi-select-container">
                {values.map((value, index) => (
                    <div key={index} className="multi-select-tag">
                        {value}
                        <button type="button" onClick={() => removeValue(value)} className="remove-tag-btn">&times;</button>
                    </div>
                ))}
                <input
                    list={`${name}-datalist`}
                    id={`${name}-input`}
                    name={name}
                    value={inputValue}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    className="creatable-select-input"
                    placeholder="Select or type and press Enter"
                />
            </div>
            <datalist id={`${name}-datalist`}>
                {options.map((opt, index) => <option key={index} value={opt} />)}
            </datalist>
             {required && values.length === 0 && <input type="text" style={{height: 0, padding: 0, border: 'none', position: 'absolute', opacity: 0}} required value="" readOnly />}
        </div>
    );
};

const initialPropositionForm = {
    name: '',
    brandIdentity: '',
    customerAvatar: '',
    uniqueApproach: [],
    sellingPoint: []
};

const initialPitchForm = {
    name: '',
    brandIdentity: '',
    customerAvatar: '',
    brandProposition: ''
};

const PropositionPitchBot = ({ onBack, apiKey }) => {
    const [activeTab, setActiveTab] = useState('proposition');
    const [propositionForm, setPropositionForm] = useState(initialPropositionForm);
    const [pitchForm, setPitchForm] = useState(initialPitchForm);
    
    const [propositionResult, setPropositionResult] = useState('');
    const [pitchResult, setPitchResult] = useState('');

    const [loading, setLoading] = useState({ proposition: false, pitch: false });
    const [error, setError] = useState({ proposition: '', pitch: '' });
    
    const [copied, setCopied] = useState('');
    const [showInput, setShowInput] = useState('');

    const handlePropositionChange = (e) => {
        setPropositionForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };
    
     const handleMultiSelectChange = (name, newValues) => {
        setPropositionForm(prev => ({ ...prev, [name]: newValues }));
    };

    const handlePitchChange = (e) => {
        setPitchForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleClear = (bot) => {
        if (bot === 'proposition') {
            setPropositionForm(initialPropositionForm);
            setPropositionResult('');
            setError(prev => ({ ...prev, proposition: '' }));
            setShowInput('');
        } else {
            setPitchForm(initialPitchForm);
            setPitchResult('');
            setError(prev => ({ ...prev, pitch: '' }));
             setShowInput('');
        }
    };

    const propositionProgress = useMemo(() => {
        let filled = 0;
        if (propositionForm.name) filled++;
        if (propositionForm.brandIdentity) filled++;
        if (propositionForm.customerAvatar) filled++;
        if (propositionForm.uniqueApproach.length > 0) filled++;
        if (propositionForm.sellingPoint.length > 0) filled++;
        return (filled / 5) * 100;
    }, [propositionForm]);

    const pitchProgress = useMemo(() => {
        let filled = 0;
        if (pitchForm.name) filled++;
        if (pitchForm.brandIdentity) filled++;
        if (pitchForm.customerAvatar) filled++;
        if (pitchForm.brandProposition) filled++;
        return (filled / 4) * 100;
    }, [pitchForm]);
    
    const currentProgress = activeTab === 'proposition' ? propositionProgress : pitchProgress;

    const handleSubmit = async (e, bot) => {
        e.preventDefault();
        setLoading(prev => ({...prev, [bot]: true}));
        setError(prev => ({...prev, [bot]: ''}));

        let prompt;
        if (bot === 'proposition') {
            setPropositionResult('');
            prompt = `
                **Goal:**
                Craft the perfect brand message that reflects who we are, connects with our audience, highlights our unique way of doing things, and shows what makes us different and better than others.

                **Context:**
                - Brand Identity: ${propositionForm.brandIdentity}
                - Customer Avatar: ${propositionForm.customerAvatar}
                - Unique Approach: ${propositionForm.uniqueApproach.join(', ')}
                - USPs: ${propositionForm.sellingPoint.join(', ')}

                **Intent:**
                Develop a clear, simple, and powerful brand proposition that captures all these aspects. The proposition should be short and memorable, while also speaking directly to the customer. It must express the brand’s identity, resonate with the target audience, and highlight the unique benefits of the product or service.

                **Instructions:**
                Analyze the brand identity, customer avatar, unique approach, and USPs.
                Suggest a short and memorable brand proposition (one sentence or tagline-style).
                Break down the brand proposition into 3 core pillars that explain:
                How it reflects the brand identity.
                How it connects with the customer avatar.
                How it highlights the unique approach and USPs.
                Keep the language clear, direct, and customer-focused.
                Present the output in the following format:

                **📊 Presentation Format**

                **Brand Proposition:**
                "[Short, memorable statement that captures the brand]"

                **Core Pillars:**
                *   **Identity Connection** – [How the message reflects who we are]
                *   **Audience Resonance** – [How the message speaks to the customer avatar]
                *   **Unique Differentiation** – [How the message highlights our unique approach and USPs]
            `;
        } else { 
            setPitchResult('');
            prompt = `
                **Goal:**
                To develop a complete and actionable Pitch Position for the brand. This includes defining the core communication strategy and then crafting ready-to-use pitch assets that are consistent with that strategy.

                **Context:**
                - Brand Name: ${pitchForm.name}
                - Brand Identity: ${pitchForm.brandIdentity}
                - Customer Avatar: ${pitchForm.customerAvatar}
                - Brand Proposition: ${pitchForm.brandProposition}

                **Intent:**
                First, to establish a clear and strategic communication plan that outlines the message focus, target audience, and key points. Second, to translate this strategy into practical, compelling, and ready-to-use communication tools (like an elevator pitch and social media bio) that will resonate with the target audience and strengthen brand success.

                **Instructions:**
                Analyze the provided brand context to generate a two-part Pitch Position output.
                1.  **Part 1: Communication Strategy:**
                    *   Define the **Message Focus**, explaining the main themes or values to emphasize.
                    *   Reiterate the **Target Audience**, describing who the message should reach.
                    *   List 3-4 **Key Points to Highlight**, detailing the specific benefits or differentiators.
                2.  **Part 2: Pitch Assets:**
                    *   Based on the strategy from Part 1, craft an **Elevator Pitch** (approx. 30 seconds).
                    *   Create a concise **Social Media Bio** (max 160 characters).
                    *   Distill the brand's essence into a single, powerful **Core Message**.
                3.  Keep the language clear, engaging, and aligned with the brand's established tone.
                4.  Present the output strictly in the format below using markdown.

                **📊 Presentation Format**

                ### Part 1: Communication Strategy
                ---
                **Message Focus:**
                [Explain the main themes/values to emphasize in communication based on the brand's identity and proposition.]

                **Target Audience:**
                [Describe the customer avatar and who the message should reach.]

                **Key Points to Highlight:**
                - **[Key Point 1]:** [Benefit or differentiator]
                - **[Key Point 2]:** [Benefit or differentiator]
                - **[Key Point 3]:** [Benefit or differentiator]

                ### Part 2: Ready-to-Use Pitch Assets
                ---
                **Elevator Pitch:**
                [A compelling 30-second pitch, crafted from the strategy above, that introduces the brand, its purpose, and its unique value.]

                **Social Media Bio:**
                [A short, catchy bio (1-2 sentences) perfect for social media profiles.]

                **Core Message:**
                [A single, powerful phrase or tagline that captures the essence of the brand, based on the communication strategy.]
            `;
        }

        try {
            const ai = new GoogleGenAI({ apiKey: apiKey });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });
            if (bot === 'proposition') {
                setPropositionResult(response.text);
            } else {
                setPitchResult(response.text);
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? `Error: ${err.message}` : 'An unknown error occurred.';
            setError(prev => ({...prev, [bot]: errorMessage}));
        } finally {
            setLoading(prev => ({...prev, [bot]: false}));
        }
    };

    const handleCopy = (text, bot) => {
        navigator.clipboard.writeText(text);
        setCopied(bot);
        setTimeout(() => setCopied(''), 2000);
    };

    const renderResult = (bot) => {
        const result = bot === 'proposition' ? propositionResult : pitchResult;
        const isLoading = loading[bot];
        const errorMessage = error[bot];
        const resultId = bot === 'proposition' ? 'proposition-result' : 'pitch-result';
        
        if (errorMessage) return <p className="error-message">{errorMessage}</p>;
        if (result) {
             return (
                <div className="result-section">
                     <div className="result-header">
                        <button onClick={() => generatePDF(resultId, bot === 'proposition' ? 'Brand_Proposition' : 'Pitch_Position')} className="pdf-btn">
                            Download PDF
                        </button>
                        <button onClick={() => handleCopy(result, bot)} className="copy-btn">
                            {copied === bot ? 'Copied!' : 'Copy Result'}
                        </button>
                    </div>
                    <div id={resultId} className="output-content" dangerouslySetInnerHTML={{ __html: safeMarked(result) }} />
                    <div className="form-actions result-actions">
                        <button onClick={() => handleClear(bot)}>Start Over</button>
                    </div>
                </div>
             )
        }
        return null;
    };

    return (
        <div className="container proposition-pitch-container">
            <button onClick={onBack} className="back-button-quiz">← Back to Tools</button>
            <header>
                <h1>Proposition & Pitch Bot</h1>
                <p>Craft your perfect brand message and pitch.</p>
            </header>

            <div className="progress-bar-container">
                <div className="progress-bar" style={{ width: `${currentProgress}%` }}></div>
                <span>{Math.round(currentProgress)}% Complete</span>
            </div>

            <div className="tabs">
                <button className={`tab-button ${activeTab === 'proposition' ? 'active' : ''}`} onClick={() => setActiveTab('proposition')}>Brand Proposition</button>
                <button className={`tab-button ${activeTab === 'pitch' ? 'active' : ''}`} onClick={() => setActiveTab('pitch')}>Pitch Position</button>
            </div>

            {activeTab === 'proposition' && (
                <div className="bot-section">
                    {!propositionResult && (
                        <form onSubmit={(e) => handleSubmit(e, 'proposition')}>
                            <div className="form-group">
                                <label>Name*</label>
                                <input type="text" name="name" value={propositionForm.name} onChange={handlePropositionChange} required />
                            </div>
                            <div className="form-group">
                                <label>Paste your Brand Identity output here:*</label>
                                <textarea name="brandIdentity" value={propositionForm.brandIdentity} onChange={handlePropositionChange} rows={4} required />
                            </div>
                            <div className="form-group">
                                <label>Paste your Customer Avatar output here:*</label>
                                <textarea name="customerAvatar" value={propositionForm.customerAvatar} onChange={handlePropositionChange} rows={4} required />
                            </div>
                            <MultiSelectCreatable 
                                label="Unique Approach Modifier (Select from the dropdown)" 
                                name="uniqueApproach"
                                values={propositionForm.uniqueApproach}
                                onChange={handleMultiSelectChange}
                                options={["Social Impact", "Community Building", "Customer Experience", "Quality Assurance", "Affordability", "Innovation", "Sustainability", "Exclusivity", "Convenience", "Personalization"]}
                                required={true}
                                tooltip="What is your unique way of delivering value?"
                            />
                             <MultiSelectCreatable 
                                label="Unique Selling point Modifier (Select from the dropdown)" 
                                name="sellingPoint"
                                values={propositionForm.sellingPoint}
                                onChange={handleMultiSelectChange}
                                options={["Unique Brand Story", "Proven Results", "Exclusive Access", "Eco-Friendliness", "Enhanced Convenience", "Exceptional Customer Service", "Customization Options", "Innovative Features", "Cost-Effectiveness", "Superior Quality"]}
                                required={true}
                                tooltip="What features make you better than competitors?"
                            />
                             <div className="form-actions">
                                <button type="submit" disabled={loading.proposition}>
                                    {loading.proposition ? <><span className="btn-spinner"></span> Generating...</> : 'Generate Proposition'}
                                </button>
                                <button type="button" onClick={() => handleClear('proposition')} className="clear-btn">Clear</button>
                            </div>
                        </form>
                    )}
                    {renderResult('proposition')}
                </div>
            )}

            {activeTab === 'pitch' && (
                 <div className="bot-section">
                    {!pitchResult && (
                        <form onSubmit={(e) => handleSubmit(e, 'pitch')}>
                             <div className="form-group">
                                <label>Name*</label>
                                <input type="text" name="name" value={pitchForm.name} onChange={handlePitchChange} required />
                            </div>
                             <div className="form-group">
                                <label>Brand Identity Output*</label>
                                <textarea name="brandIdentity" value={pitchForm.brandIdentity} onChange={handlePitchChange} rows={4} required />
                            </div>
                             <div className="form-group">
                                <label>Customer Avatar Output*</label>
                                <textarea name="customerAvatar" value={pitchForm.customerAvatar} onChange={handlePitchChange} rows={4} required />
                            </div>
                             <div className="form-group">
                                <label>Brand Proposition Output*</label>
                                <textarea name="brandProposition" value={pitchForm.brandProposition} onChange={handlePitchChange} rows={4} required />
                            </div>
                             <div className="form-actions">
                                <button type="submit" disabled={loading.pitch}>
                                     {loading.pitch ? <><span className="btn-spinner"></span> Generating...</> : 'Generate Pitch'}
                                </button>
                                <button type="button" onClick={() => handleClear('pitch')} className="clear-btn">Clear</button>
                            </div>
                        </form>
                    )}
                    {renderResult('pitch')}
                 </div>
            )}
        </div>
    );
};

const initialOfferLadderForm = {
    productName: '',
    brandIdentity: '',
    pitchProposition: '',
    objectionList: '',
    offerPackages: ''
};

const OfferValueLadderBot = ({ onBack, apiKey }) => {
    const [activeTab, setActiveTab] = useState('objections');
    const [formData, setFormData] = useState(initialOfferLadderForm);
    const [results, setResults] = useState({ objections: '', packages: '', ladder: '' });
    const [loading, setLoading] = useState({ objections: false, packages: false, ladder: false });
    const [error, setError] = useState({ objections: '', packages: '', ladder: '' });
    const [copied, setCopied] = useState('');

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleClear = (tab) => {
        setFormData(initialOfferLadderForm);
        setResults(prev => ({ ...prev, [tab]: '' }));
        setError(prev => ({ ...prev, [tab]: '' }));
    };

    const handleSubmit = async (e, tab) => {
        e.preventDefault();
        setLoading(prev => ({ ...prev, [tab]: true }));
        setError(prev => ({ ...prev, [tab]: '' }));
        setResults(prev => ({ ...prev, [tab]: '' }));

        let prompt = '';
        if (tab === 'objections') {
            prompt = `
                **Goal:** Identify and overcome customer objections using the Value Equation framework.
                **Context:**
                - Product/Service: ${formData.productName}
                - Brand Identity: ${formData.brandIdentity}
                - Pitch Proposition: ${formData.pitchProposition}
                
                **Instruction:** 
                Analyze the context and identify the top objections in four specific categories: Outcome, Uncertainty, Speed, and Sacrifice.
                
                Create a table with the following columns: "Category", "Objection", and "Rebuttal/Solution".
                
                For EACH category below, list the top 5 most critical objections and provide a persuasive rebuttal for each:
                1. **Outcome:** Objections about the results customers expect (e.g., "Will this really work?").
                2. **Uncertainty:** Objections based on risk or trust (e.g., "Is this a scam?", "What if I fail?").
                3. **Speed:** Objections about time to value (e.g., "It takes too long").
                4. **Sacrifice:** Objections about effort/cost (e.g., "Too expensive", "Too hard").
                
                Format the output as a clean Markdown table.
            `;
        } else if (tab === 'packages') {
            prompt = `
                **Goal:** Design the ultimate offer package that perfectly fits customer needs.
                **Context:**
                - Product/Service Name: ${formData.productName}
                - Brand Identity: ${formData.brandIdentity}
                - Pitch Proposition: ${formData.pitchProposition}
                - Objections List: ${formData.objectionList}
                
                **Intent:** Evaluate and recommend the best delivery format, offer stack, and pricing strategy modifiers to create a value-packed, user-friendly, and budget-conscious package.
                
                **Instructions:**
                1. Analyze the product’s delivery format (how customers receive it).
                2. Define what the package includes (core items + bonuses).
                3. Explain pricing strategy (value perception, savings, affordability).
                4. Build an Offer Stack that directly attacks objections (Outcome, Uncertainty, Speed, Sacrifice).
                5. Create 3 distinct packages: Starter, Core, and VIP/Premium.
                6. Present the final recommendation in a structured bundle format.
                
                **Presentation Format (Strictly Follow):**
                
                ### Bundle Offer Stack
                
                #### 1. [Starter Package Name]
                - **Description:** [Who it’s for / why it’s perfect]
                - **Includes:** [List of items or services]
                - **Price:** [Price point]
                - **Savings:** [How much saved vs. buying individually]
                - **Offer Stack (Bonuses that destroy objections):**
                  - [Bonus/discount/extra that addresses objections]
                  - [Bonus/discount/extra that addresses objections]
                
                #### 2. [Core Package Name]
                - **Description:** [Who it’s for / why it’s perfect]
                - **Includes:** [List of items or services]
                - **Price:** [Price point]
                - **Savings:** [How much saved vs. buying individually]
                - **Offer Stack (Bonuses that destroy objections):**
                  - [Bonus/discount/extra that addresses objections]
                  - [Bonus/discount/extra that addresses objections]
                  - [Bonus/discount/extra that addresses objections]

                #### 3. [VIP Package Name]
                - **Description:** [Who it’s for / why it’s perfect]
                - **Includes:** [List of items or services]
                - **Price:** [Price point]
                - **Savings:** [How much saved vs. buying individually]
                - **Offer Stack (Bonuses that destroy objections):**
                  - [Bonus/discount/extra that addresses objections]
                  - [Bonus/discount/extra that addresses objections]
                  - [Bonus/discount/extra that addresses objections]
                
                Format in clean Markdown.
            `;
        } else if (tab === 'ladder') {
            prompt = `
                **Goal:** Design the most suitable value ladder for my business (Awareness to Advocacy).
                **Context:**
                - Product/Service Name: ${formData.productName}
                - Pitch Proposition: ${formData.pitchProposition}
                - Objections List: ${formData.objectionList}
                - Offer Packages: ${formData.offerPackages}
                
                **Intent:** Create a clear, easy-to-follow value ladder that helps customers move naturally from entry-level offers to premium packages. The structure should show how objections are addressed at each stage, how the pitch position is reinforced, and how offer packages are integrated to add value.
                
                **Instructions:**
                Analyze the pitch position, objections list, and offer packages.
                Suggest a step-by-step value ladder structure (from awareness to advocacy).
                
                **Presentation Format (Strictly Follow):**
                
                ### Step 1: Awareness & Engagement
                - **Pitch Position:** [How branding/pitch captures attention]
                - **Address Objections:** [Which objections are handled at this stage]
                - **Offer Package Integration:** [Free or low-barrier offers that build trust]
                
                ### Step 2: Entry-Level Engagement
                - **Pitch Position:** [How pitch builds credibility and value]
                - **Address Objections:** [Ease of use, trust, compatibility]
                - **Offer Package Integration:** [Affordable starter package + guarantees]
                
                ### Step 3: Enhanced Engagement
                - **Pitch Position:** [Add exclusivity, personalization, premium value]
                - **Address Objections:** [Warranty, support, sustainability proof]
                - **Offer Package Integration:** [Premium packages, subscriptions, upgrades]
                
                ### Step 4: Loyalty & Advocacy
                - **Pitch Position:** [Reinforce brand values + loyalty benefits]
                - **Address Objections:** [Skill improvement, routine compatibility]
                - **Offer Package Integration:** [Limited editions, loyalty rewards, VIP perks]
                
                ### Step 5: Brand Ambassadors
                - **Pitch Position:** [Highlight community + global involvement]
                - **Address Objections:** [Ease of use, positive influence]
                - **Offer Package Integration:** [Ambassador program, discounts, content creation opportunities]
                
                ### Step 6: Sustainability Champions
                - **Pitch Position:** [Reinforce sustainability + social impact]
                - **Address Objections:** [Eco-compatibility, trust in initiatives]
                - **Offer Package Integration:** [Charity partnerships, eco-friendly bonuses, impact-driven rewards]
                
                Format as clean Markdown.
            `;
        }

        try {
            const ai = new GoogleGenAI({ apiKey: apiKey });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });
            setResults(prev => ({ ...prev, [tab]: response.text }));
        } catch (err) {
            const errorMessage = err instanceof Error ? `Error: ${err.message}` : 'An unknown error occurred.';
            setError(prev => ({ ...prev, [tab]: errorMessage }));
        } finally {
            setLoading(prev => ({ ...prev, [tab]: false }));
        }
    };

    const handleCopy = (text, tab) => {
        navigator.clipboard.writeText(text);
        setCopied(tab);
        setTimeout(() => setCopied(''), 2000);
    };

    const renderResult = (tab) => {
        const result = results[tab];
        const errorMessage = error[tab];
        const resultId = `${tab}-result`;
        const fileName = tab === 'objections' ? 'Objection_List' : tab === 'packages' ? 'Offer_Packages' : 'Value_Ladder';
        
        if (errorMessage) return <p className="error-message">{errorMessage}</p>;
        if (result) {
             return (
                <div className="result-section">
                     <div className="result-header">
                        <button onClick={() => generatePDF(resultId, fileName)} className="pdf-btn">
                            Download PDF
                        </button>
                        <button onClick={() => handleCopy(result, tab)} className="copy-btn">
                            {copied === tab ? 'Copied!' : 'Copy Result'}
                        </button>
                    </div>
                    <div id={resultId} className="output-content" dangerouslySetInnerHTML={{ __html: safeMarked(result) }} />
                    <div className="form-actions result-actions">
                        <button onClick={() => handleClear(tab)}>Start Over</button>
                    </div>
                </div>
             )
        }
        return null;
    };

    return (
        <div className="container proposition-pitch-container">
            <button onClick={onBack} className="back-button-quiz">← Back to Tools</button>
            <header>
                <h1>Offer & Value Ladder Bot</h1>
                <p>Strategize your offers, handle objections, and build your value ladder.</p>
            </header>

            <div className="tabs">
                <button className={`tab-button ${activeTab === 'objections' ? 'active' : ''}`} onClick={() => setActiveTab('objections')}>Objections List</button>
                <button className={`tab-button ${activeTab === 'packages' ? 'active' : ''}`} onClick={() => setActiveTab('packages')}>Offer Packages</button>
                <button className={`tab-button ${activeTab === 'ladder' ? 'active' : ''}`} onClick={() => setActiveTab('ladder')}>Value Ladder</button>
            </div>

            {activeTab === 'objections' && (
                <div className="bot-section">
                    {!results.objections && (
                        <form onSubmit={(e) => handleSubmit(e, 'objections')}>
                            <div className="form-group">
                                <label>Name* <Tooltip text="Your Product or Service Name" /></label>
                                <input type="text" name="productName" value={formData.productName} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label>Paste your Brand Identity output here:* <Tooltip text="Paste the full output from the Brand Identity Bot" /></label>
                                <textarea name="brandIdentity" value={formData.brandIdentity} onChange={handleChange} rows={6} required />
                            </div>
                            <div className="form-group">
                                <label>Paste your Pitch Proposition output here:* <Tooltip text="Paste the full output from the Proposition & Pitch Bot" /></label>
                                <textarea name="pitchProposition" value={formData.pitchProposition} onChange={handleChange} rows={6} required />
                            </div>
                            <div className="form-actions">
                                <button type="submit" disabled={loading.objections}>
                                    {loading.objections ? <><span className="btn-spinner"></span> Generating...</> : 'Generate Objections'}
                                </button>
                                <button type="button" onClick={() => handleClear('objections')} className="clear-btn">Clear</button>
                            </div>
                        </form>
                    )}
                    {renderResult('objections')}
                </div>
            )}

            {activeTab === 'packages' && (
                <div className="bot-section">
                    {!results.packages && (
                        <form onSubmit={(e) => handleSubmit(e, 'packages')}>
                             <div className="form-group">
                                <label>Name*</label>
                                <input type="text" name="productName" value={formData.productName} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label>Paste your Brand Identity output here:*</label>
                                <textarea name="brandIdentity" value={formData.brandIdentity} onChange={handleChange} rows={6} required />
                            </div>
                            <div className="form-group">
                                <label>Paste your Pitch Proposition output here:*</label>
                                <textarea name="pitchProposition" value={formData.pitchProposition} onChange={handleChange} rows={6} required />
                            </div>
                             <div className="form-group">
                                <label>Paste your Objection List output here:*</label>
                                <textarea name="objectionList" value={formData.objectionList} onChange={handleChange} rows={6} required />
                            </div>
                            <div className="form-actions">
                                <button type="submit" disabled={loading.packages}>
                                     {loading.packages ? <><span className="btn-spinner"></span> Creating...</> : 'Create Packages'}
                                </button>
                                <button type="button" onClick={() => handleClear('packages')} className="clear-btn">Clear</button>
                            </div>
                        </form>
                    )}
                    {renderResult('packages')}
                </div>
            )}

            {activeTab === 'ladder' && (
                <div className="bot-section">
                    {!results.ladder && (
                        <form onSubmit={(e) => handleSubmit(e, 'ladder')}>
                             <div className="form-group">
                                <label>Name*</label>
                                <input type="text" name="productName" value={formData.productName} onChange={handleChange} required />
                            </div>
                             <div className="form-group">
                                <label>Paste your Pitch Proposition output here:*</label>
                                <textarea name="pitchProposition" value={formData.pitchProposition} onChange={handleChange} rows={6} required />
                            </div>
                             <div className="form-group">
                                <label>Paste your Objection List output here:*</label>
                                <textarea name="objectionList" value={formData.objectionList} onChange={handleChange} rows={6} required />
                            </div>
                             <div className="form-group">
                                <label>Paste your Offer Package output here:*</label>
                                <textarea name="offerPackages" value={formData.offerPackages} onChange={handleChange} rows={6} required />
                            </div>
                            <div className="form-actions">
                                <button type="submit" disabled={loading.ladder}>
                                     {loading.ladder ? <><span className="btn-spinner"></span> Building...</> : 'Build Ladder'}
                                </button>
                                <button type="button" onClick={() => handleClear('ladder')} className="clear-btn">Clear</button>
                            </div>
                        </form>
                    )}
                    {renderResult('ladder')}
                </div>
            )}
        </div>
    );
};

// --- FOOTER COMPONENT ---
const Footer = () => {
    return (
        <footer className="app-footer">
            <div className="footer-content">
                <p className="footer-dev-name">Designed & Developed by <strong>Md Razibul Hasan</strong></p>
                <p className="footer-details">
                    AI Agent & Bot Building Expert <span className="separator">/</span> Mobile no: 01716 596929
                </p>
                <p className="footer-email">Email: email2razibul@gmail.com</p>
            </div>
            <div className="footer-legal">
                <span>© {new Date().getFullYear()} Marketing & Branding AI Tools</span>
            </div>
        </footer>
    );
};

// --- AUTH COMPONENT ---
const AuthScreen = ({ onLogin }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [isVerifying, setIsVerifying] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        // Simulate network request
        setTimeout(() => {
            setLoading(false);
            if (isLogin) {
                 onLogin({ email, name: email.split('@')[0] });
            } else {
                 setIsVerifying(true);
            }
        }, 1500);
    };

    const handleVerify = (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setTimeout(() => {
            setLoading(false);
            if (verificationCode === '123456') {
                onLogin({ email, name: email.split('@')[0] });
            } else {
                setError('Invalid code. Hint: 123456');
            }
        }, 1500);
    }

    if (isVerifying) {
        return (
            <div className="auth-container">
                <div className="auth-card" style={{ flexDirection: 'column', maxWidth: '420px', minHeight: 'auto' }}>
                    <div style={{ padding: '40px' }}>
                        <div className="auth-logo">
                            <h1>Verify Account</h1>
                        </div>
                        <p className="auth-subtitle">
                            Enter the verification code sent to <strong>{email}</strong>.
                            <br />
                            <span style={{ fontSize: '0.9em', color: '#64748b' }}>(Use code <strong>123456</strong>)</span>
                        </p>
                        <form className="auth-form" onSubmit={handleVerify}>
                            <div className="auth-input-group">
                                <label>Verification Code</label>
                                <input 
                                    type="text" 
                                    required 
                                    placeholder="123456"
                                    value={verificationCode}
                                    onChange={(e) => setVerificationCode(e.target.value)}
                                    style={{textAlign: 'center', letterSpacing: '2px', fontSize: '1.2rem'}}
                                />
                            </div>
                             {error && <p className="error-message" style={{fontSize: '0.9rem'}}>{error}</p>}
                            <button type="submit" className="auth-button" disabled={loading}>
                                {loading ? 'Verifying...' : 'Verify Code'}
                            </button>
                        </form>
                         <div className="auth-switch">
                            <button onClick={() => {setIsVerifying(false); setVerificationCode(''); setError('');}}>Back to Sign Up</button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-left">
                    <div className="auth-logo">
                        <h1>Marketing & Branding AI Tools</h1>
                    </div>
                    <p className="auth-tagline">Unlock your brand's potential with AI precision.</p>
                    <p className="auth-subtitle">
                        {isLogin ? 'Welcome back! Please sign in to continue.' : 'Create your account to start building your brand.'}
                    </p>
                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="auth-input-group">
                            <label>Email Address</label>
                            <input 
                                type="email" 
                                required 
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div className="auth-input-group">
                            <label>Password</label>
                            <input 
                                type="password" 
                                required 
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                        <button type="submit" className="auth-button" disabled={loading}>
                            {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
                        </button>
                    </form>
                    <div className="auth-switch">
                        {isLogin ? "Don't have an account? " : "Already have an account? "}
                        <button onClick={() => setIsLogin(!isLogin)}>
                            {isLogin ? 'Sign Up' : 'Sign In'}
                        </button>
                    </div>
                    <div className="trust-section">
                        <p>Trusted by modern marketers</p>
                        <div className="trust-icons">⭐⭐⭐⭐⭐</div>
                    </div>
                </div>
                
                <div className="auth-right">
                    <div className="testimonial-content">
                        <div className="quote-icon">❝</div>
                        <p className="quote-text">The Customer Psychology Bot revealed insights about our audience that we never imagined. It's a game-changer for our marketing ROI.</p>
                        <div className="quote-author">
                            <strong>Sarah Jenkins</strong>
                            <span>CMO at TechFlow Solutions</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- HOME SCREEN ---
const Home = ({ onNavigate, user, onLogout, apiKey, setApiKey }) => {
    const isKeyValid = apiKey && apiKey.trim().length > 0;

    return (
        <div className="container home-container">
            <button className="logout-btn-top" onClick={onLogout}>Logout</button>
            <div className="home-header">
                <h1>Welcome, {user.name}</h1>
                <p>Select a tool to start building your brand identity.</p>
            </div>

            <div className="api-key-section">
                <label htmlFor="apiKey">Enter your Gemini API Key to activate tools:</label>
                <input 
                    type="password" 
                    id="apiKey"
                    placeholder="Paste your Gemini API Key here" 
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                />
            </div>
            
            <div className="tool-grid">
                <div className={`tool-card ${!isKeyValid ? 'disabled' : ''}`} onClick={() => isKeyValid && onNavigate('brand-identity')}>
                    <span className="tool-icon">✨</span>
                    <h3>Brand Identity Bot</h3>
                    <p>Define your mission, vision, and core values through an interactive quiz.</p>
                    <span className="cta-text">{isKeyValid ? 'Start Building →' : 'Enter API Key to Unlock 🔒'}</span>
                </div>
                <div className={`tool-card ${!isKeyValid ? 'disabled' : ''}`} onClick={() => isKeyValid && onNavigate('customer-psychology')}>
                    <span className="tool-icon">🧠</span>
                    <h3>Customer Psychology Bot</h3>
                    <p>Understand your ideal customer's needs, pains, and motivations.</p>
                    <span className="cta-text">{isKeyValid ? 'Analyze Audience →' : 'Enter API Key to Unlock 🔒'}</span>
                </div>
                <div className={`tool-card ${!isKeyValid ? 'disabled' : ''}`} onClick={() => isKeyValid && onNavigate('proposition-pitch')}>
                    <span className="tool-icon">📢</span>
                    <h3>Proposition & Pitch Bot</h3>
                    <p>Craft your unique value proposition and elevator pitch strategy.</p>
                    <span className="cta-text">{isKeyValid ? 'Create Pitch →' : 'Enter API Key to Unlock 🔒'}</span>
                </div>
                 <div className={`tool-card ${!isKeyValid ? 'disabled' : ''}`} onClick={() => isKeyValid && onNavigate('offer-value-ladder')}>
                    <span className="tool-icon">📈</span>
                    <h3>Offer & Value Ladder Bot</h3>
                    <p>Handle objections, create offer packages, and build your value ladder.</p>
                    <span className="cta-text">{isKeyValid ? 'Strategize Now →' : 'Enter API Key to Unlock 🔒'}</span>
                </div>
            </div>
        </div>
    );
};

// --- APP COMPONENT ---
const App = () => {
    const [user, setUser] = useState(null);
    const [currentView, setCurrentView] = useState('home');
    const [apiKey, setApiKey] = useState('');

    const renderView = () => {
        if (!user) {
            return <AuthScreen onLogin={setUser} />;
        }

        switch(currentView) {
            case 'brand-identity':
                return <BrandIdentityBot onBack={() => setCurrentView('home')} apiKey={apiKey} />;
            case 'customer-psychology':
                return <CustomerPsychologyBot onBack={() => setCurrentView('home')} apiKey={apiKey} />;
            case 'proposition-pitch':
                return <PropositionPitchBot onBack={() => setCurrentView('home')} apiKey={apiKey} />;
            case 'offer-value-ladder':
                return <OfferValueLadderBot onBack={() => setCurrentView('home')} apiKey={apiKey} />;
            case 'home':
            default:
                return <Home onNavigate={setCurrentView} user={user} onLogout={() => setUser(null)} apiKey={apiKey} setApiKey={setApiKey} />;
        }
    };

    return (
        <div id="app-wrapper">
            <div className="main-content">
                {renderView()}
            </div>
            <Footer />
        </div>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
