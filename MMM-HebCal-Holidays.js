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
		animationSpeed: 1000,
		retryDelay: 2500,
		updateInterval: 60 * 60 * 1000
    },

    // Define required scripts.
    getScrips: function() {
        return ["moment.js"];
    },

    // Define start sequence.
    start: function() {
        Log.info("Starting module: " + this.name);

        this.CandleLightsData = {};
        this.loaded = false;
        this.scheduleUpdate(this.config.initialLoadDelay);
        this.sound = null;
    },

    getDom: function () {
    	var self = this;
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

    	var mNow = moment();
    	var mC = moment(this.CandleLightsData.candlesDate);
    	var mH = moment(this.CandleLightsData.havdalahDate);

    	var HTML = '<table class="small calendar">';

		for (var i=0; i<this.CandleLightsData.length; i++) {
			HTML	+=	'<tr class="normal" style="color: white;">'
					+	'	<td class="symbol align-right"><span class="fa fa-fw fa-calendar"></span></td>'
					+	'	<td class="title">' + this.CandleLightsData[i].name + '</td>'
					+	'	<td class="time light">' + this.CandleLightsData[i].value + '</td>'
					+	'</tr>';
		}


    	wrapper.innerHTML = HTML + "</table>";
    	return wrapper;
    },
    getSoundToPlay: function (timeSpan) {
    	for (var i=0; i<this.config.sounds.length; i++)
    		if (this.config.sounds[i].minutsBefore == Math.floor(timeSpan.asMinutes()) && Math.floor(timeSpan.seconds()) <= 1)
    			return new Audio(this.config.sounds[i].audioFile);

    	return null;
    },
    playSound: function (sound) {
   		if (sound != undefined && sound != null && (this.sound == null || this.sound.paused)) {
   			this.sound = sound;
   			this.sound.play();
   		}
    },

    updateData: function () {
    	this.sendSocketNotification("HEBCALHOLIDAYS_GET", {
    		config: this.config
    	});
    	this.scheduleUpdate(this.config.updateInterval);
    },

    scheduleUpdate: function(delay) {
    	var nextLoad = this.config.updateInterval;

        if (typeof delay !== "undefined" && delay >= 0) {
            nextLoad = delay;
        }

        var self = this
        setTimeout(function() {
        	self.updateData();
        }, nextLoad);
    },

	// Override socket notification handler.
    socketNotificationReceived: function (notification, payload) {
    	if (notification === "HEBCALHOLIDAYS_SET") {
    		if (payload.error === null) {
    			this.parseData(payload.body);
    			this.updateDom(0);
    		}
    		else {
    			var self = this
    			Log.error("Error Loading Url '" + this.config.url + "; message: " + payload.error.message);
    			setTimeout(function () {
    				self.updateData();
    			}, this.config.retryDelay);
    		}
    	}
    },

    parseData: function (body) {
    	this.CandleLightsData = JSON.parse(body);
    	this.loaded = true;
    },
    replaceAll: function(data, find, replace) {
		return data.split(find).join(replace);
    },
    parseDate: function (value) {
		value = value.substring(value.indexOf("T") + 1);
		value = value.substring(0, 5);
		return value;
	}
})
