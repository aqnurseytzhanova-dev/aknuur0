class JobListingsApp {
  constructor() {
    this.jobs = [];
    this.selectedFilters = [];
    this.init();
  }

  async init() {
    await this.loadData();
    this.render();
    this.attachEventListeners();
  }

  async loadData() {
    try {
      const response = await fetch('./data.json');
      this.jobs = await response.json();
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }

  getFilteredJobs() {
    if (this.selectedFilters.length === 0) {
      return this.jobs;
    }

    return this.jobs.filter(job => {
      const jobTags = [
        job.role,
        job.level,
        ...job.languages,
        ...job.tools
      ];

      return this.selectedFilters.every(filter =>
        jobTags.includes(filter)
      );
    });
  }

  addFilter(tag) {
    if (!this.selectedFilters.includes(tag)) {
      this.selectedFilters.push(tag);
      this.render();
    }
  }

  removeFilter(tag) {
    this.selectedFilters = this.selectedFilters.filter(f => f !== tag);
    this.render();
  }

  clearFilters() {
    this.selectedFilters = [];
    this.render();
  }

  createFilterBar() {
    if (this.selectedFilters.length === 0) {
      return '';
    }

    const filterTags = this.selectedFilters
      .map(filter => `
        <div class="filter-tag">
          <span>${filter}</span>
          <button class="filter-remove" data-filter="${filter}">
            <img src="./images/icon-remove.svg"> 
          </button>
        </div>
      `)
      .join('');

    return `
      <div class="filter-bar">
        <div class="filter-tags">
          ${filterTags}
        </div>
        <button class="clear-btn">Clear</button>
      </div>
    `;
  }

  createJobCard(job) {
    const allTags = [
      { label: job.role, type: 'role' },
      { label: job.level, type: 'level' },
      ...job.languages.map(lang => ({ label: lang, type: 'language' })),
      ...job.tools.map(tool => ({ label: tool, type: 'tool' }))
    ];

    const badges = `
      ${job.new ? '<span class="badge badge-new">New!</span>' : ''}
      ${job.featured ? '<span class="badge badge-featured">Featured</span>' : ''}
    `;

    const tags = allTags
      .map(tag => `
        <button class="job-tag" data-tag="${tag.label}">
          ${tag.label}
        </button>
      `)
      .join('');

    return `
      <div class="job-card ${job.featured ? 'featured' : ''}">
        <div class="job-header">
          <img src="${job.logo}" alt="${job.company}" class="company-logo">
          <div class="job-info">
            <div class="company-name">
              ${job.company}
              ${badges}
            </div>
            <h3 class="job-title">${job.position}</h3>
            <div class="job-meta">
              <span>${job.postedAt}</span>
              <span>${job.contract}</span>
              <span>${job.location}</span>
            </div>
          </div>
        </div>
        <div class="job-tags">
          ${tags}
        </div>
      </div>
    `;
  }

  render() {
    const container = document.getElementById('app');
    const filteredJobs = this.getFilteredJobs();

    const jobsHTML = filteredJobs
      .map(job => this.createJobCard(job))
      .join('');

    container.innerHTML = `
      ${this.createFilterBar()}
      <div class="jobs-container">
        ${jobsHTML || '<p class="no-results">No jobs match your filters</p>'}
      </div>
    `;

    this.attachEventListeners();
  }

  attachEventListeners() {
    const clearBtn = document.querySelector('.clear-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => this.clearFilters());
    }

    document.querySelectorAll('.filter-remove').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const filter = btn.dataset.filter;
        this.removeFilter(filter);
      });
    });

    document.querySelectorAll('.job-tag').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tag = btn.dataset.tag;
        this.addFilter(tag);
      });
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new JobListingsApp();
});
