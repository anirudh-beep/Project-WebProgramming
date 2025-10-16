// Main navigation functions
function navigateToSeeker() {
    window.location.href = 'job-seeker.html';
}

function navigateToRecruiter() {
    window.location.href = 'job-recruiter.html';
}

// Add some interactive effects
document.addEventListener('DOMContentLoaded', function() {
    // Add loading animation
    const cards = document.querySelectorAll('.choice-card');
    
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            card.style.transition = 'all 0.6s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 200);
    });
    
    // Add click sound effect (optional)
    cards.forEach(card => {
        card.addEventListener('click', function() {
            // You can add a click sound here if desired
            console.log('Card clicked');
        });
    });
});

