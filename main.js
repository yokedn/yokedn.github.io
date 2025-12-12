// 主逻辑 - 加载和显示书籍
document.addEventListener('DOMContentLoaded', function() {
    console.log('页面加载完成，开始加载书籍数据...');
    loadBooks();
});

// 加载书籍数据
async function loadBooks() {
    try {
        console.log('正在请求 books.json 文件...');
        
        const response = await fetch('books.json', {
            headers: {
                'Accept': 'application/json'
            }
        });
        
        console.log('响应状态:', response.status, response.statusText);
        
        if (!response.ok) {
            throw new Error(`HTTP错误! 状态码: ${response.status}`);
        }
        
        const text = await response.text();
        console.log('收到响应文本:', text.substring(0, 200) + '...');
        
        const books = JSON.parse(text);
        
        if (!Array.isArray(books)) {
            throw new Error('数据格式错误：books.json应该是一个数组');
        }
        
        console.log('成功解析书籍:', books.length, '本');
        displayBooks(books);
        
    } catch (error) {
        console.error('加载书籍数据失败:', error);
        showError('加载失败：请确保books.json文件存在且格式正确。错误：' + error.message);
    }
}

// 显示书籍
function displayBooks(books) {
    // 更新总数量
    document.getElementById('totalCount').textContent = books.length;
    
    // 自动生成分类筛选按钮
    generateCategoryButtons(books);
    
    // 显示精选推荐书籍 (featured: true)
    const featuredBooks = books.filter(book => book.featured === true);
    console.log('精选推荐书籍:', featuredBooks.length, '本');
    displayFeaturedBooks(featuredBooks);
    
    // 显示全部书籍
    displayAllBooks(books);
}

// 自动生成分类按钮
function generateCategoryButtons(books) {
    // 收集所有不重复的分类
    const categories = ['全部'];
    books.forEach(book => {
        if (book.category && !categories.includes(book.category)) {
            categories.push(book.category);
        }
    });
    
    // 计算每个分类的书籍数量
    const categoryCounts = {};
    books.forEach(book => {
        categoryCounts[book.category] = (categoryCounts[book.category] || 0) + 1;
    });
    
    // 生成分类按钮HTML
    const categoryFilter = document.querySelector('.category-filter');
    categoryFilter.innerHTML = categories.map(category => {
        const count = category === '全部' ? books.length : categoryCounts[category] || 0;
        return `<button class="category-btn ${category === '全部' ? 'active' : ''}" 
                data-category="${category}">${category} (${count})</button>`;
    }).join('');
    
    // 重新绑定事件
    setupCategoryFilter();
}

// 显示精选推荐
function displayFeaturedBooks(featuredBooks) {
    const container = document.getElementById('featuredBooks');
    
    if (featuredBooks.length === 0) {
        container.innerHTML = '<div class="error">暂无推荐书籍，请检查books.json中的featured字段</div>';
        return;
    }
    
    container.innerHTML = featuredBooks.map(book => `
        <div class="featured-card">
            <h3>${book.title}</h3>
            <p class="featured-author">作者：${book.author}</p>
            <p class="featured-desc">${book.description}</p>
            <div style="margin-top: 10px; margin-bottom: 15px;">
                <span style="background: #e8f4fd; color: #2c5282; padding: 4px 12px; border-radius: 12px; font-size: 0.85rem;">
                    ${book.category}
                </span>
                ${book.year ? `<span style="margin-left: 8px; color: #666; font-size: 0.85rem;">${book.year}年出版</span>` : ''}
            </div>
            <a href="detail.html?id=${book.id}" class="read-more">
                阅读详情 →
            </a>
        </div>
    `).join('');
}

// 显示全部书籍
function displayAllBooks(books) {
    const container = document.getElementById('booksContainer');
    
    if (books.length === 0) {
        container.innerHTML = '<div class="loading">暂无书籍数据</div>';
        return;
    }
    
    container.innerHTML = books.map(book => `
        <div class="book-card" data-category="${book.category}">
            <h4>${book.title}</h4>
            <p class="author">作者：${book.author}</p>
            <p class="desc">${book.description}</p>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 15px;">
                <span style="background: #f0f7ff; color: #4a6fa5; padding: 4px 12px; border-radius: 12px; font-size: 0.85rem;">
                    ${book.category}
                </span>
                <a href="detail.html?id=${book.id}" style="color: #4a6fa5; text-decoration: none; font-weight: 600; font-size: 0.9rem;">
                    查看详情 →
                </a>
            </div>
        </div>
    `).join('');
}

// 设置分类筛选
function setupCategoryFilter() {
    const buttons = document.querySelectorAll('.category-btn');
    
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            // 更新按钮状态
            buttons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // 获取选中的分类
            const category = this.getAttribute('data-category');
            filterBooksByCategory(category);
        });
    });
}

// 按分类筛选书籍
function filterBooksByCategory(category) {
    const allCards = document.querySelectorAll('.book-card');
    
    allCards.forEach(card => {
        if (category === '全部' || card.getAttribute('data-category') === category) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// 显示错误
function showError(message) {
    document.getElementById('featuredBooks').innerHTML = 
        `<div class="error">${message}</div>`;
    document.getElementById('booksContainer').innerHTML = '';
}