'use strict';
'require form';
'require uci';
'require view';

return view.extend({
	load: function() {
		return uci.load('homepage_api');
	},

	render: function() {
		var m, s, o;

		m = new form.Map('homepage_api', _('Homepage API'),
			_('Configure a read-only rpcd user for the Homepage OpenWrt widget. Save & Apply writes the rpcd ACL and restarts rpcd.'));

		s = m.section(form.NamedSection, 'main', 'service', _('API user'));
		s.anonymous = true;

		o = s.option(form.Flag, 'enabled', _('Enable'));
		o.rmempty = false;

		o = s.option(form.Value, 'username', _('Username'));
		o.placeholder = 'homepage';
		o.datatype = 'uciname';
		o.rmempty = false;

		o = s.option(form.Value, 'password', _('New password'));
		o.password = true;
		o.rmempty = true;
		o.description = _('Set this once, then Save & Apply. The plugin stores only the generated password hash.');

		o = s.option(form.Value, 'password_hash', _('Password hash'));
		o.readonly = true;
		o.rmempty = true;
		o.description = _('Generated with uhttpd -m. Leave this field unchanged unless you know what you are doing.');

		o = s.option(form.Value, 'lan_interface', _('LAN ubus interface'));
		o.placeholder = 'lan';
		o.datatype = 'uciname';
		o.rmempty = false;
		o.description = _('Usually lan. The generated ACL grants network.interface.NAME.status.');

		o = s.option(form.Flag, 'include_wan', _('Include WAN status'));
		o.default = '1';
		o.rmempty = false;
		o.description = _('Also grant network.interface.wan.status for dashboards that show WAN data.');

		o = s.option(form.Flag, 'include_wan6', _('Include WAN6 status'));
		o.default = '1';
		o.rmempty = false;
		o.description = _('Also grant network.interface.wan6.status for IPv6 dashboard data.');

		o = s.option(form.Value, 'homepage_url', _('Router URL'));
		o.placeholder = 'http://192.168.99.251';
		o.rmempty = false;

		o = s.option(form.Value, 'widget_interface', _('Homepage interfaceName'));
		o.placeholder = 'br-lan';
		o.rmempty = false;

		o = s.option(form.Value, 'description', _('Homepage description'));
		o.placeholder = 'ImmortalWrt';
		o.rmempty = true;

		o = s.option(form.DummyValue, '_snippet', _('Homepage services.yaml'));
		o.rawhtml = true;
		o.cfgvalue = function(section_id) {
			var url = uci.get('homepage_api', section_id, 'homepage_url') || 'http://192.168.99.251';
			var username = uci.get('homepage_api', section_id, 'username') || 'homepage';
			var iface = uci.get('homepage_api', section_id, 'widget_interface') || 'br-lan';
			var desc = uci.get('homepage_api', section_id, 'description') || 'ImmortalWrt';
			var text = [
				'- OpenWrt:',
				'    icon: openwrt.png',
				'    href: ' + url,
				'    description: ' + desc,
				'    ping: ' + url.replace(/^https?:\/\//, '').replace(/[:/].*$/, ''),
				'    widget:',
				'      type: openwrt',
				'      url: ' + url,
				'      username: ' + username,
				'      password: "the password you set above"',
				'      interfaceName: ' + iface
			].join('\n');

			return E('pre', { 'style': 'white-space: pre-wrap; user-select: text;' }, [ text ]);
		};

		return m.render();
	}
});
