// Mathematical functions for Poisson distribution
class PoissonDistribution {
    constructor() {
        this.e = Math.E;
        this.chart = null;
        this.correctAnswers = 0;
        this.totalProblems = 3;
    }

    // Calculate factorial
    factorial(n) {
        if (n <= 1) return 1;
        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }

    // Calculate Poisson probability P(X = k) with parameter lambda
    probability(k, lambda) {
        return (Math.pow(lambda, k) * Math.pow(this.e, -lambda)) / this.factorial(k);
    }

    // Calculate cumulative probability P(X <= k)
    cumulativeProbability(k, lambda) {
        let sum = 0;
        for (let i = 0; i <= k; i++) {
            sum += this.probability(i, lambda);
        }
        return sum;
    }

    // Generate distribution data for chart
    generateDistribution(lambda) {
        const maxK = Math.max(15, Math.ceil(lambda + 4 * Math.sqrt(lambda)));
        const labels = [];
        const probabilities = [];

        for (let k = 0; k <= maxK; k++) {
            labels.push(k.toString());
            probabilities.push(this.probability(k, lambda) * 100); // Convert to percentage
        }

        return { labels, probabilities };
    }

    // Initialize Chart.js
    initChart() {
        const ctx = document.getElementById('poissonChart').getContext('2d');
        
        this.chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [{
                    label: 'Probabilidad (%)',
                    data: [],
                    backgroundColor: 'rgba(0, 122, 255, 0.8)',
                    borderColor: 'rgba(0, 122, 255, 1)',
                    borderWidth: 1,
                    borderRadius: 4,
                    borderSkipped: false,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                    duration: 400,
                    easing: 'ease-in-out'
                },
                plugins: {
                    title: {
                        display: true,
                        text: 'Distribución de Poisson',
                        font: {
                            size: 16,
                            weight: 'bold'
                        },
                        color: '#1D1D1F'
                    },
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 30,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            },
                            color: '#6E6E73',
                            font: {
                                size: 12
                            }
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        },
                        title: {
                            display: true,
                            text: 'Probabilidad',
                            color: '#1D1D1F',
                            font: {
                                size: 14,
                                weight: 'bold'
                            }
                        }
                    },
                    x: {
                        ticks: {
                            color: '#6E6E73',
                            font: {
                                size: 12
                            }
                        },
                        grid: {
                            display: false
                        },
                        title: {
                            display: true,
                            text: 'Número de eventos (k)',
                            color: '#1D1D1F',
                            font: {
                                size: 14,
                                weight: 'bold'
                            }
                        }
                    }
                }
            }
        });
    }

    // Update chart with new lambda value
    updateChart(lambda) {
        const distribution = this.generateDistribution(lambda);
        
        this.chart.data.labels = distribution.labels;
        this.chart.data.datasets[0].data = distribution.probabilities;
        
        // Adjust y-axis max based on the highest probability
        const maxProb = Math.max(...distribution.probabilities);
        this.chart.options.scales.y.max = Math.ceil(maxProb * 1.2);
        
        this.chart.update();
    }

    // Update statistics display
    updateStats(lambda) {
        const mean = lambda;
        const variance = lambda;
        const stdDev = Math.sqrt(variance);

        // Calculate specific probabilities
        const probZero = this.probability(0, lambda) * 100;
        const probLambda = this.probability(Math.round(lambda), lambda) * 100;
        const probCumulative = this.cumulativeProbability(Math.round(lambda), lambda) * 100;

        // Update DOM elements
        document.getElementById('meanValue').textContent = mean.toFixed(1);
        document.getElementById('varianceValue').textContent = variance.toFixed(1);
        document.getElementById('stdValue').textContent = stdDev.toFixed(2);
        document.getElementById('probZero').textContent = probZero.toFixed(2) + '%';
        document.getElementById('probLambda').textContent = probLambda.toFixed(2) + '%';
        document.getElementById('probCumulative').textContent = probCumulative.toFixed(2) + '%';

        // Update slider value display
        const slider = document.getElementById('lambdaSlider');
        const sliderValue = document.querySelector('.slider-value');
        const percentage = ((lambda - slider.min) / (slider.max - slider.min)) * 100;
        sliderValue.style.left = percentage + '%';
        sliderValue.textContent = lambda.toFixed(1);
    }

    // Check answer for activity problems
    checkProblemAnswer(problemNum, expectedAnswer, lambda, problemDescription) {
        const userAnswerElement = document.getElementById(`answer${problemNum}`);
        const resultElement = document.getElementById(`result${problemNum}`);
        const userAnswer = parseFloat(userAnswerElement.value);

        if (isNaN(userAnswer) || userAnswer < 0 || userAnswer > 100) {
            this.showResult(resultElement, 'error', 'Por favor, introduce un valor válido entre 0 y 100.');
            return false;
        }

        let expectedProbability;
        
        switch (problemNum) {
            case 1: // Exact calls
                expectedProbability = this.probability(expectedAnswer, lambda) * 100;
                break;
            case 2: // Cumulative probability
                expectedProbability = this.cumulativeProbability(3, lambda) * 100;
                break;
            case 3: // More than 10
                expectedProbability = (1 - this.cumulativeProbability(10, lambda)) * 100;
                break;
            default:
                return false;
        }

        const tolerance = 2.0; // Allow 2% tolerance
        const difference = Math.abs(userAnswer - expectedProbability);

        if (difference <= tolerance) {
            this.showResult(resultElement, 'correct', 
                `¡Correcto! ${problemDescription} Tu respuesta: ${userAnswer.toFixed(1)}%, Esperado: ${expectedProbability.toFixed(1)}%`);
            
            if (!resultElement.classList.contains('correct')) {
                this.correctAnswers++;
                this.updateScore();
            }
            
            return true;
        } else {
            this.showResult(resultElement, 'incorrect', 
                `Incorrecto. ${problemDescription} Respuesta esperada: ${expectedProbability.toFixed(1)}%`);
            return false;
        }
    }

    // Show result message
    showResult(element, type, message) {
        element.className = `result ${type}`;
        element.textContent = message;
        element.style.display = 'block';
    }

    // Update score display
    updateScore() {
        const correctCount = document.getElementById('correctCount');
        const successPercentage = document.getElementById('successPercentage');
        const percentage = (this.correctAnswers / this.totalProblems) * 100;

        correctCount.textContent = `${this.correctAnswers} / ${this.totalProblems}`;
        successPercentage.textContent = `${percentage.toFixed(0)}%`;

        // Add celebration animation if perfect score
        if (this.correctAnswers === this.totalProblems) {
            this.celebrateSuccess();
        }
    }

    // Reset activity
    resetActivity() {
        // Reset answers
        for (let i = 1; i <= 3; i++) {
            document.getElementById(`answer${i}`).value = '';
            document.getElementById(`result${i}`).style.display = 'none';
        }

        // Reset score
        this.correctAnswers = 0;
        this.updateScore();

        // Add reset animation
        const scoreCard = document.querySelector('.score-card');
        scoreCard.style.transform = 'scale(0.95)';
        setTimeout(() => {
            scoreCard.style.transform = 'scale(1)';
        }, 200);
    }

    // Success celebration
    celebrateSuccess() {
        const scoreCard = document.querySelector('.score-card');
        scoreCard.style.background = 'linear-gradient(135deg, rgba(52, 199, 89, 0.1), rgba(0, 122, 255, 0.1))';
        scoreCard.style.borderColor = 'var(--success)';
        
        setTimeout(() => {
            scoreCard.style.background = 'var(--page-bg)';
            scoreCard.style.borderColor = 'var(--primary-500)';
        }, 3000);
    }
}

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    const poisson = new PoissonDistribution();
    
    // Initialize chart
    poisson.initChart();
    
    // Set initial lambda value
    const initialLambda = 5.0;
    poisson.updateChart(initialLambda);
    poisson.updateStats(initialLambda);
    
    // Setup slider interaction
    const slider = document.getElementById('lambdaSlider');
    let updateTimeout;
    
    slider.addEventListener('input', function() {
        const lambda = parseFloat(this.value);
        
        // Clear previous timeout
        clearTimeout(updateTimeout);
        
        // Debounce updates for smooth performance
        updateTimeout = setTimeout(() => {
            poisson.updateChart(lambda);
            poisson.updateStats(lambda);
        }, 50);
    });
    
    // Setup smooth scrolling for navigation
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Setup activity checkers
    window.checkAnswer = function(problemNum, expectedAnswer, lambda, description) {
        return poisson.checkProblemAnswer(problemNum, expectedAnswer, lambda, description);
    };
    
    // Setup reset button
    document.getElementById('resetActivity').addEventListener('click', function() {
        poisson.resetActivity();
    });
    
    // Animate sections on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe all cards and sections
    document.querySelectorAll('.concept-card, .problem-card, .visualization-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
    
    // Hero animation completion
    setTimeout(() => {
        document.querySelector('.hero-content').style.opacity = '1';
    }, 100);
    
    // Navigation background on scroll
    window.addEventListener('scroll', function() {
        const nav = document.querySelector('.nav');
        if (window.scrollY > 50) {
            nav.style.background = 'rgba(245, 245, 247, 0.95)';
        } else {
            nav.style.background = 'rgba(245, 245, 247, 0.8)';
        }
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && e.target.classList.contains('check-btn')) {
            e.target.click();
        }
    });
    
    // Touch gesture support for mobile
    let touchStartY = 0;
    let touchEndY = 0;
    
    document.addEventListener('touchstart', function(e) {
        touchStartY = e.changedTouches[0].screenY;
    });
    
    document.addEventListener('touchend', function(e) {
        touchEndY = e.changedTouches[0].screenY;
        handleSwipe();
    });
    
    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartY - touchEndY;
        
        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                // Swipe up - could trigger scroll to next section
                console.log('Swipe up detected');
            } else {
                // Swipe down - could trigger scroll to previous section
                console.log('Swipe down detected');
            }
        }
    }
    
    // Performance monitoring
    if ('performance' in window) {
        window.addEventListener('load', function() {
            const loadTime = performance.now();
            console.log(`Page loaded in ${loadTime.toFixed(2)}ms`);
        });
    }
    
    // Error handling
    window.addEventListener('error', function(e) {
        console.error('JavaScript error:', e.error);
    });
    
    // Service worker registration (for future PWA features)
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', function() {
            // Could register service worker here for offline functionality
            console.log('Service Worker support detected');
        });
    }
});

// Global utility functions
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Utility function to format numbers
function formatNumber(num, decimals = 2) {
    return parseFloat(num).toFixed(decimals);
}

// Utility function to validate email (future feature)
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Export functions for testing (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        PoissonDistribution,
        scrollToSection,
        formatNumber,
        validateEmail
    };
}
