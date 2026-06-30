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
			_('为 Homepage 的 OpenWrt 组件配置只读 rpcd 用户。保存并应用后会写入 rpcd ACL 并重启 rpcd。'));

		s = m.section(form.NamedSection, 'main', 'service', _('API 用户'));
		s.anonymous = true;

		o = s.option(form.Flag, 'enabled', _('启用'));
		o.rmempty = false;

		o = s.option(form.Value, 'username', _('用户名'));
		o.placeholder = 'homepage';
		o.datatype = 'uciname';
		o.rmempty = false;

		o = s.option(form.Value, 'password', _('新密码'));
		o.password = true;
		o.rmempty = true;
		o.description = _('只需要设置一次，然后点击保存并应用。插件只会保存生成后的密码哈希。');

		o = s.option(form.Value, 'password_hash', _('密码哈希'));
		o.readonly = true;
		o.rmempty = true;
		o.description = _('由 uhttpd -m 生成。除非你明确知道自己在做什么，否则请保持此字段不变。');

		o = s.option(form.Value, 'lan_interface', _('LAN ubus 接口'));
		o.placeholder = 'lan';
		o.datatype = 'uciname';
		o.rmempty = false;
		o.description = _('通常为 lan。生成的 ACL 会授权 network.interface.NAME.status。');

		o = s.option(form.Flag, 'include_wan', _('包含 WAN 状态'));
		o.default = '1';
		o.rmempty = false;
		o.description = _('同时授权 network.interface.wan.status，供需要显示 WAN 数据的仪表盘使用。');

		o = s.option(form.Flag, 'include_wan6', _('包含 WAN6 状态'));
		o.default = '1';
		o.rmempty = false;
		o.description = _('同时授权 network.interface.wan6.status，供需要显示 IPv6 数据的仪表盘使用。');

		o = s.option(form.Value, 'homepage_url', _('路由器 URL'));
		o.placeholder = 'http://192.168.99.251';
		o.rmempty = false;

		o = s.option(form.Value, 'widget_interface', _('Homepage 接口名'));
		o.placeholder = 'br-lan';
		o.rmempty = false;

		o = s.option(form.Value, 'description', _('Homepage 描述'));
		o.placeholder = 'ImmortalWrt';
		o.rmempty = true;

		o = s.option(form.DummyValue, '_snippet', _('Homepage services.yaml 配置片段'));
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
				'      password: "上面设置的新密码"',
				'      interfaceName: ' + iface
			].join('\n');

			return E('pre', { 'style': 'white-space: pre-wrap; user-select: text;' }, [ text ]);
		};

		return m.render();
	}
});
