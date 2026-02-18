const foodDatabase = [
    { id: 1, name: "Ribeye Steak", emoji: "🥩", tags: ["hearty", "cheat"], desc: "High protein, heavy meal." },
    { id: 2, name: "Greek Yogurt Bowl", emoji: "🥣", tags: ["light", "healthy"], desc: "Low calorie, fresh snack." },
    { id: 3, name: "Double Cheeseburger", emoji: "🍔", tags: ["cheat", "casual"], desc: "The ultimate indulgence." },
    { id: 4, name: "Chicken Club", emoji: "🥪", tags: ["casual", "light"], desc: "Easy everyday lunch." },
    { id: 5, name: "Lamb Stew", emoji: "🥘", tags: ["hearty", "warm"], desc: "Slow-cooked filling meal." },
    { id: 6, name: "Hummus Plate", emoji: "🥙", tags: ["light", "casual"], desc: "Quick and healthy bite." }
];

class FoodCravingApp {
    constructor() {
        this.apiKey = "AIzaSyDt8IWEgKgpNaWI99ZtKNMS8bzGC7fPLM4";
        this.currentRecipe = null;
        this.init();
    }

    init() {
        this.renderResults(foodDatabase);
        this.loadSavedRecipes();

        document.getElementById('searchBtn').onclick = () => this.handleSearch();
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.onclick = (e) => this.filter(e.target);
        });

        document.querySelector('.close-modal').onclick = () => {
            document.getElementById('recipeModal').style.display = 'none';
        };

        document.getElementById('saveRecipeBtn').onclick = () => this.saveCurrentRecipe();
    }

    filter(btn) {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const f = btn.dataset.filter;
        const filtered = f === 'all' ? foodDatabase : foodDatabase.filter(item => item.tags.includes(f));
        this.renderResults(filtered);
    }

    handleSearch() {
        const q = document.getElementById('cravingInput').value.toLowerCase();
        const filtered = foodDatabase.filter(item => item.name.toLowerCase().includes(q) || item.tags.some(t => t.includes(q)));
        this.renderResults(filtered);
    }

    renderResults(items) {
        const container = document.getElementById('resultsSection');
        container.innerHTML = items.map(food => `
            <div class="food-card">
                <span class="food-emoji">${food.emoji}</span>
                <h3>${food.name}</h3>
                <div>${food.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
                <button class="recipe-btn" onclick="app.fetchRecipe('${food.name}', '${food.tags[0]}')">Get Recipe</button>
            </div>
        `).join('');
    }

    async fetchRecipe(name, cat) {
        const modal = document.getElementById('recipeModal');
        const detail = document.getElementById('recipeDetail');
        const controls = document.getElementById('modalControls');
        
        modal.style.display = 'flex';
        controls.style.display = 'none';
        detail.innerHTML = "<p>Chef Gemini is typing...</p>";

        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this.apiKey}`;
        
        try {
            const resp = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: `JSON recipe for ${name} (${cat} style). Keys: title, ingredients[], steps[], proTip. No markdown.` }] }]
                })
            });
            const data = await resp.json();
            const raw = data.candidates[0].content.parts[0].text.replace(/```json|```/g, "");
            this.currentRecipe = JSON.parse(raw);
            
            detail.innerHTML = `
                <div class="recipe-content">
                    <h2>${this.currentRecipe.title}</h2>
                    <h4>Ingredients:</h4><ul>${this.currentRecipe.ingredients.map(i => `<li>${i}</li>`).join('')}</ul>
                    <h4>Steps:</h4><ol>${this.currentRecipe.steps.map(s => `<li>${s}</li>`).join('')}</ol>
                    <p style="background:#eee; padding:10px; border-radius:5px; margin-top:10px;">💡 ${this.currentRecipe.proTip}</p>
                </div>
            `;
            controls.style.display = 'block';
        } catch (e) {
            detail.innerHTML = "Error fetching recipe. Check connection.";
        }
    }

    saveCurrentRecipe() {
        let saved = JSON.parse(localStorage.getItem('myRecipes') || '[]');
        saved.push(this.currentRecipe);
        localStorage.setItem('myRecipes', JSON.stringify(saved));
        this.loadSavedRecipes();
        alert("Saved to Cookbook!");
    }

    loadSavedRecipes() {
        const container = document.getElementById('savedRecipes');
        const saved = JSON.parse(localStorage.getItem('myRecipes') || '[]');
        container.innerHTML = saved.map(r => `
            <div class="food-card" style="background:#2d3436">
                <h4>${r.title}</h4>
                <button class="recipe-btn" style="background:#e94560; color:white;" onclick="app.showSaved('${r.title}')">View</button>
            </div>
        `).join('');
    }

    showSaved(title) {
        const saved = JSON.parse(localStorage.getItem('myRecipes') || '[]');
        const recipe = saved.find(r => r.title === title);
        this.currentRecipe = recipe;
        this.fetchRecipe(recipe.title, 'saved'); // Simplified for view
    }
}

const app = new FoodCravingApp();
