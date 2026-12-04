/* Magic Mirror
 * Module: MMM-HebCal-Holidays
 *
 * By Gal Lissak
 * MIT Licensed.
 */

Module.register("MMM-HebCal-Holidays", {
	// Default module config.
	defaults: {
		initialLoadDelay: 0,
		retryDelay: 2500,
		updateInterval: 60 * 60 * 1000
	},

	// Define start sequence.
	start: function () {
		Log.info("Starting module: " + this.name);

		this.rows = [];
		this.loaded = false;
		this.lastBody = null;
		this.scheduleUpdate(this.config.initialLoadDelay);
	},

	getDom: function () {
		var wrapper = document.createElement("div");

		if (!this.loaded) {
			wrapper.innerHTML = this.translate("LOADING");
			wrapper.className = "dimmed light";
			wrapper.style = "padding:7px 25% 7px 25%; direction:rtl; text-align:center; background-color:black";
			return wrapper;
		}

		wrapper.style.fontSize = "18px";
		wrapper.style.lineHeight = "20px";
		wrapper.style.direction = "rtl";

		var HTML = '<table class="small calendar">';

		for (var i = 0; i < this.rows.length; i++) {
			HTML	+=	'<tr class="normal" style="color: white;">'
					+	'	<td class="symbol align-right"><span class="fa fa-fw fa-calendar"></span></td>'
					+	'	<td class="title">' + this.rows[i].name + '</td>'
					+	'	<td class="time light">' + this.rows[i].value + '</td>'
					+	'</tr>';
		}

		wrapper.innerHTML = HTML + "</table>";
		return wrapper;
	},

	updateData: function () {
		this.sendSocketNotification("HEBCALHOLIDAYS_GET", {
			config: this.config
		});
		this.scheduleUpdate(this.config.updateInterval);
	},

	// Only one request timer is ever pending: a new one replaces the previous one
	scheduleUpdate: function (delay) {
		var self = this;

		clearTimeout(this.updateTimer);
		this.updateTimer = setTimeout(function () {
			self.updateData();
		}, delay);
	},

	// Override socket notification handler.
	socketNotificationReceived: function (notification, payload) {
		if (notification !== "HEBCALHOLIDAYS_SET")
			return;

		if (payload.error !== null) {
			Log.error(this.name + ": error loading '" + this.config.url + "'; message: " + payload.error.message);
			this.scheduleUpdate(this.config.retryDelay);
			return;
		}

		// Same answer as last time: nothing to redraw
		if (payload.body === this.lastBody)
			return;

		try {
			this.rows = JSON.parse(payload.body);
		}
		catch (err) {
			Log.error(this.name + ": bad data from '" + this.config.url + "'; message: " + err.message);
			return;
		}

		this.lastBody = payload.body;
		this.loaded = true;
		this.updateDom(0);
	}
})
