document.addEventListener('DOMContentLoaded', function () {
    loadNotes();

    // Save button click
    document.getElementById('saveBtn').addEventListener('click', function () {
        let noteText = document.getElementById('noteInput').value.trim();

        if (noteText === '') {
            alert('Please type something!');
            return;
        }

        chrome.storage.local.get(['notes'], function (result) {
            let notes = result.notes || [];

            // Save note with date and time
            let noteObject = {
                text: noteText,
                date: new Date().toLocaleString()
            };

            notes.push(noteObject);
            chrome.storage.local.set({ notes: notes }, function () {
                document.getElementById('noteInput').value = '';
                loadNotes();
            });
        });
    });

    // Search notes
    document.getElementById('searchInput').addEventListener('input', function () {
        let searchText = this.value.toLowerCase();
        let noteItems = document.querySelectorAll('.note-item');

        noteItems.forEach(function (item) {
            let text = item.querySelector('.note-text').textContent.toLowerCase();
            if (text.includes(searchText)) {
                item.style.display = 'flex';
            } else {
                item.style.display = 'none';
            }
        });
    });
});

// Load and display all notes
function loadNotes() {
    chrome.storage.local.get(['notes'], function (result) {
        let notes = result.notes || [];
        let notesList = document.getElementById('notesList');
        notesList.innerHTML = '';

        notes.forEach(function (note, index) {
            // Handle both old (string) and new (object) format
            let noteText = typeof note === 'object' ? note.text : note;
            let noteDate = typeof note === 'object' ? note.date : '';

            let div = document.createElement('div');
            div.className = 'note-item';
            div.innerHTML = `
        <div class="note-content">
          <span class="note-text">${noteText}</span>
          <span class="note-date">${noteDate ? '🕐 ' + noteDate : ''}</span>
        </div>
        <button class="delete-btn" data-index="${index}">🗑️</button>
      `;
            notesList.appendChild(div);
        });

        document.querySelectorAll('.delete-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                let index = parseInt(this.getAttribute('data-index'));
                deleteNote(index);
            });
        });
    });
}
// Delete a note
function deleteNote(index) {
    chrome.storage.local.get(['notes'], function (result) {
        let notes = result.notes || [];
        notes.splice(index, 1);
        chrome.storage.local.set({ notes: notes }, function () {
            loadNotes();
        });
    });
}