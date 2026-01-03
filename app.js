// We'll load recipe data from recipes.json at runtime
let recipes = {};

// Theme names for display
const themeNames = {
    french: "French Cuisine",
    italian: "Italian Cuisine",
    indian: "Indian Cuisine",
    batchcooking: "Batch Cooking",
    healthy: "Healthy Recipes"
};

// DOM Elements
const themeButtons = document.querySelectorAll('.theme-btn');
const recipesContainer = document.getElementById('recipes-container');
const recipesTitle = document.getElementById('recipes-title');
const modal = document.getElementById('recipe-modal');
const modalBody = document.getElementById('modal-body');
const modalClose = document.getElementById('modal-close');
const modalBackdrop = document.getElementById('modal-backdrop');

// Event Listeners
themeButtons.forEach(button => {
    button.addEventListener('click', () => {
        const theme = button.dataset.theme;
        selectTheme(button, theme);
    });
});

// Modal handlers
modalClose?.addEventListener('click', hideModal);
modalBackdrop?.addEventListener('click', hideModal);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideModal(); });

// Select theme and load recipes
function selectTheme(button, theme) {
    // Update active button
    themeButtons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');

    // Show loading state
    showLoading();

    // Simulate loading delay for better UX
    setTimeout(() => {
        loadRecipes(theme);
    }, 500);
}

// Show loading spinner
function showLoading() {
    recipesContainer.innerHTML = `
        <div class="loading">
            <div class="loading-spinner"></div>
            <p style="margin-top: 1rem; color: var(--text-light);">Loading delicious recipes...</p>
        </div>
    `;
}

// Load recipes for a theme
function loadRecipes(theme) {
    const themeRecipes = recipes[theme];
    recipesTitle.textContent = themeNames[theme];

    if (!themeRecipes || themeRecipes.length === 0) {
        recipesContainer.innerHTML = '<p style="text-align: center; color: var(--text-light);">No recipes found for this theme.</p>';
        return;
    }

    recipesContainer.innerHTML = themeRecipes.map(recipe => createRecipeCard(recipe)).join('');

    // Attach click handlers and add animation to cards
    const cards = document.querySelectorAll('.recipe-card');
    cards.forEach((card, index) => {
        // click -> open modal with recipe details
        card.addEventListener('click', () => {
            const id = Number(card.dataset.id);
            const themeList = recipes[theme];
            const recipe = themeList.find(r => r.id === id);
            if (recipe) showRecipeModal(recipe);
        });

        // entrance animation
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        setTimeout(() => {
            card.style.transition = 'all 0.4s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

// Create recipe card HTML
function createRecipeCard(recipe) {
    const difficultyClass = `difficulty-${recipe.difficulty}`;
    const difficultyText = recipe.difficulty.charAt(0).toUpperCase() + recipe.difficulty.slice(1);
    return `
        <article class="recipe-card" data-id="${recipe.id}">
            <div class="recipe-image">${recipe.emoji}</div>
            <div class="recipe-content">
                <h3 class="recipe-title">${recipe.title}</h3>
                <p class="recipe-description">${recipe.description}</p>
                <div class="recipe-meta">
                    <span class="recipe-time">⏱️ ${recipe.time}</span>
                    <span class="recipe-difficulty ${difficultyClass}">${difficultyText}</span>
                </div>
            </div>
        </article>
    `;
}

// Initialize with a welcome message
document.addEventListener('DOMContentLoaded', () => {
    recipesContainer.innerHTML = `
        <div style="text-align: center; padding: 3rem; grid-column: 1 / -1;">
            <p style="font-size: 4rem; margin-bottom: 1rem;">👨‍🍳🐀</p>
            <p style="color: var(--text-light); font-size: 1.1rem;">
                Welcome to Ratatouille! Select a cuisine theme above to discover amazing recipes.
            </p>
        </div>
    `;

    // Load recipes.json
    fetch('recipes.json')
        .then(res => res.ok ? res.json() : Promise.reject(res.status))
        .then(data => {
            recipes = data;
        })
        .catch(err => {
            console.error('Failed to load recipes.json', err);
            recipesContainer.innerHTML = '<p style="text-align:center; color:var(--text-light);">Unable to load recipes data.</p>';
        });
});

// Modal rendering
function showRecipeModal(recipe) {
    modalBody.innerHTML = `
        <h2>${recipe.emoji} ${recipe.title}</h2>
        <p class="modal-desc">${recipe.description}</p>
        <h3>Ingredients</h3>
        <ul class="ingredients-list">
            ${ (recipe.ingredients || []).map(i => `<li>${i}</li>`).join('') }
        </ul>
        <h3>How to make it</h3>
        <ol class="instructions-list">
            ${ (recipe.instructions || []).map(s => `<li>${s}</li>`).join('') }
        </ol>
    `;
    modal.classList.remove('hidden');
}

function hideModal() {
    modal.classList.add('hidden');
    modalBody.innerHTML = '';
}
