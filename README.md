# MMM-HebCal-Holidays

Shows a list of upcoming Jewish holidays and calendar events, one row per event with its name and when it occurs.

A module for [MagicMirror²](https://magicmirror.builders).

## Installation

```sh
cd ~/MagicMirror/modules
git clone https://github.com/glissak/MMM-HebCal-Holidays.git
```

No `npm install` is needed.

## Configuration

```js
{
	module: "MMM-HebCal-Holidays",
	header: "לוח שנה",
	position: "top_right",
	config: {
		url: "http://localhost:1880/HebCal/Holiday",
		updateInterval: 10 * 60 * 1000
	}
},
```

| Option | Default | Description |
| --- | --- | --- |
| `url` | none | Address that returns the data (required) |
| `updateInterval` | 1 hour | Refresh interval, in milliseconds |
| `initialLoadDelay` | `0` | Delay before the first load, in milliseconds |
| `retryDelay` | `2500` | Delay before retrying after an error, in milliseconds |

## Data

The module does not compute anything itself: it reads ready-made JSON from the `url` you give it. The author serves that JSON from a Node-RED flow on the same machine. The JSON is a list of rows, each with `name` and `value`: the two texts shown in the row.

## License

MIT. See [LICENSE](LICENSE).
