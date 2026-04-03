/**
 * schedule.js — Real-time open/closed status for Nogués Abogados y asesores
 *
 * Schedule rules:
 *   Monday (1), Wednesday (3), Friday (5):  09:00 – 15:00
 *   Tuesday (2), Thursday (4):              09:00 – 15:00  +  16:30 – 19:30
 *   Saturday (6), Sunday (0):               Cerrado
 */

(function () {
  'use strict';

  /**
   * Checks if the office is currently open based on browser local time.
   * @returns {{ isOpen: boolean, label: string, title: string }}
   */
  function getScheduleStatus() {
    const now  = new Date();
    const day  = now.getDay();      // 0=Sun … 6=Sat
    const h    = now.getHours();
    const m    = now.getMinutes();
    const mins = h * 60 + m;       // Total minutes from midnight

    // Helper: minutes from 'HH:MM' string
    function t(str) {
      const [hh, mm] = str.split(':').map(Number);
      return hh * 60 + mm;
    }

    let isOpen = false;
    let title  = '';

    // Saturday / Sunday
    if (day === 0 || day === 6) {
      isOpen = false;
      title  = '🔴 Cerrado — Abrimos el lunes a las 09:00';
      return { isOpen, label: 'Cerrado en este momento', title };
    }

    const morningOpen  = t('09:00');
    const morningClose = t('15:00');
    const eveningOpen  = t('16:30');
    const eveningClose = t('19:30');

    const inMorning = mins >= morningOpen && mins < morningClose;

    // L, X, V (1, 3, 5) — morning only
    if (day === 1 || day === 3 || day === 5) {
      isOpen = inMorning;
      if (isOpen) {
        const closeAt = `${Math.floor(morningClose / 60)}:${String(morningClose % 60).padStart(2, '0')}`;
        title = `🟢 Abierto — Cierra a las ${closeAt}`;
      } else if (mins < morningOpen) {
        title = `🔴 Cerrado — Abrimos hoy a las 09:00`;
      } else {
        // Determine next opening day
        const daysLabel = { 1: 'mañana', 3: 'mañana', 5: 'el lunes' };
        title = `🔴 Cerrado hoy — Próxima apertura ${daysLabel[day] || 'el próximo día laborable'} a las 09:00`;
      }
      return { isOpen, label: isOpen ? 'Abierto ahora' : 'Cerrado en este momento', title };
    }

    // M, J (2, 4) — morning + evening
    if (day === 2 || day === 4) {
      const inEvening = mins >= eveningOpen && mins < eveningClose;
      isOpen = inMorning || inEvening;

      if (isOpen) {
        if (inMorning) {
          title = `🟢 Abierto — Cierra a las 15:00`;
        } else {
          title = `🟢 Abierto — Cierra a las 19:30`;
        }
      } else if (mins < morningOpen) {
        title = `🔴 Cerrado — Abrimos hoy a las 09:00`;
      } else if (mins >= morningClose && mins < eveningOpen) {
        title = `🔴 Pausa al mediodía — Reabrimos a las 16:30`;
      } else {
        title = `🔴 Cerrado — Próxima apertura mañana a las 09:00`;
      }
      return { isOpen, label: isOpen ? 'Abierto ahora' : 'Cerrado en este momento', title };
    }

    return { isOpen: false, label: 'Cerrado en este momento', title: '🔴 Cerrado' };
  }

  /**
   * Updates the DOM schedule widget.
   */
  function updateScheduleUI() {
    const statusDot  = document.getElementById('statusDot');
    const statusText = document.getElementById('statusText');
    const scheduleCard = document.getElementById('scheduleCard');

    if (!statusDot || !statusText) return;

    const { isOpen, label, title } = getScheduleStatus();

    statusDot.classList.remove('open', 'closed');
    statusDot.classList.add(isOpen ? 'open' : 'closed');
    statusText.textContent = label;
    statusText.setAttribute('title', title);

    if (scheduleCard) {
      scheduleCard.setAttribute('data-open', isOpen ? 'true' : 'false');
    }
  }

  // Run on load and refresh every 60 seconds
  document.addEventListener('DOMContentLoaded', function () {
    updateScheduleUI();
    setInterval(updateScheduleUI, 60_000);
  });
})();
