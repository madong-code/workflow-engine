/**
 * wf-flow-node-panel.js —— 流程设计器节点属性面板（选择器模式，v3.0.8）
 *
 * 配合 flow-designer.html 使用：visual-flow 挂载 :node-click/:edge-click 后，
 * 自带抽屉面板被拦截，节点/连线点击参数 {data, lf} 交给本组件展示编辑。
 *
 * 页签随节点类型变化（对齐线上 5 页签）：
 *   - start / end      仅常规配置（编码只读 + 显示名称）
 *   - decision/fork/join  常规配置 + 扩展配置
 *   - task / custom / sub_process  常规 / 表单 / 高级 / 扩展 / 调度
 *   - edge（连线）     常规配置 + 扩展配置
 *
 * properties 键名契约（NodeParser）：form / assignee / assignee_form_key /
 * group_key / assignment_handler / task_type / perform_type / reminder_time /
 * reminder_repeat / expire_time / auto_execute / callback / ext /
 * candidate_users / candidate_groups / candidate_handler /
 * countersign_type / countersign_completion_condition
 *
 * 枚举（引擎 enum）：
 *   task_type      0=主办 1=协办 2=抄送
 *   perform_type   0=普通 1=会签
 *   countersign_type 0=并行会签 1=串行会签（存放于 field 子对象或顶层）
 *
 * 保存：面板"确定" → emit confirm {id, isEdge, text, properties(增量)}，
 *       由 flow-designer.html 经 lf.graphModel 更新节点文本与 properties，
 *       画布右上角保存按钮照常触发 flow.save 回传宿主落库。
 */
(function () {
    'use strict';

    var TYPE_PREFIX = 'ingenious:';
    var FORMS_API = '/api/defines';
    var USER_SEARCH_API = '/api/users?keyword=';
    var TYPE_NAMES = {
        start: '开始节点', task: '审批节点', custom: '自定义任务', decision: '条件判断',
        fork: '分支', join: '合并', sub_process: '子流程', end: '结束节点', edge: '连线'
    };

    /* ---------- 样式注入（幂等） ---------- */
    function injectStyle() {
        if (document.getElementById('wf-flow-node-panel-style')) {
            return;
        }
        var css = [
            '.wf-np{position:fixed;top:0;right:0;bottom:0;width:410px;background:#fff;border-left:1px solid #e8ecef;',
                'box-shadow:-8px 0 24px rgba(15,18,34,.12);z-index:4000;display:flex;flex-direction:column;}',
            '.wf-np-head{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid #f0f2f5;}',
            '.wf-np-title{font-size:14px;font-weight:600;color:#262626;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
            '.wf-np-sub{font-size:12px;color:#8c8c8c;font-weight:400;margin-left:8px;}',
            '.wf-np-close{border:0;background:transparent;font-size:20px;color:#8c8c8c;cursor:pointer;line-height:1;padding:0 2px;}',
            '.wf-np-close:hover{color:#262626;}',
            '.wf-np-tabs{display:flex;gap:2px;padding:8px 16px 0;border-bottom:1px solid #f0f2f5;overflow-x:auto;}',
            '.wf-np-tab{padding:7px 10px;font-size:13px;color:#595959;cursor:pointer;border-bottom:2px solid transparent;white-space:nowrap;}',
            '.wf-np-tab:hover{color:#1e9fff;}',
            '.wf-np-tab.active{color:#1e9fff;border-bottom-color:#1e9fff;}',
            '.wf-np-body{flex:1 1 auto;overflow:auto;padding:16px;}',
            '.wf-np-item{margin-bottom:14px;}',
            '.wf-np-item>label{display:block;font-size:12px;color:#8c8c8c;margin-bottom:6px;}',
            '.wf-np-item input[type=text],.wf-np-item select,.wf-np-item textarea{box-sizing:border-box;width:100%;height:32px;padding:0 10px;',
                'border:1px solid #dcdfe6;border-radius:4px;font-size:13px;color:#333;outline:none;background:#fff;}',
            '.wf-np-item textarea{height:auto;padding:8px 10px;font-family:Consolas,Menlo,monospace;line-height:1.5;}',
            '.wf-np-item input:focus,.wf-np-item select:focus,.wf-np-item textarea:focus{border-color:#1e9fff;}',
            '.wf-np-item input[disabled]{background:#f5f7fa;color:#999;cursor:not-allowed;}',
            '.wf-np-inline{display:flex;gap:8px;}',
            '.wf-np-inline input{flex:1 1 auto;}',
            '.wf-np-inline button{flex:0 0 auto;height:32px;padding:0 12px;border:1px solid #dcdfe6;background:#fff;border-radius:4px;',
                'cursor:pointer;font-size:13px;color:#595959;}',
            '.wf-np-inline button:hover{color:#1e9fff;border-color:#1e9fff;}',
            '.wf-np-tip{font-size:12px;color:#8c8c8c;line-height:1.7;background:#f5f7fa;border-radius:4px;padding:8px 10px;}',
            '.wf-np-error{color:#f5222d;font-size:12px;margin-top:4px;}',
            '.wf-np-foot{display:flex;justify-content:flex-end;gap:10px;padding:12px 16px;border-top:1px solid #f0f2f5;}',
            '.wf-np-btn{height:32px;padding:0 18px;border-radius:4px;border:1px solid #dcdfe6;background:#fff;color:#595959;',
                'cursor:pointer;font-size:13px;}',
            '.wf-np-btn.primary{background:#1e9fff;border-color:#1e9fff;color:#fff;}',
            '.wf-np-btn.primary:hover{background:#0d8ce8;}',
            '.wf-np-enter-active,.wf-np-leave-active{transition:transform .24s ease;}',
            '.wf-np-enter-from,.wf-np-leave-to{transform:translateX(100%);}',
            '.wf-np-picker{position:fixed;inset:0;z-index:4500;}',
            '.wf-np-picker-mask{position:absolute;inset:0;background:rgba(0,0,0,.35);}',
            '.wf-np-picker-box{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:420px;max-height:72vh;',
                'background:#fff;border-radius:6px;box-shadow:0 8px 40px rgba(0,0,0,.18);display:flex;flex-direction:column;overflow:hidden;}',
            '.wf-np-picker-head{padding:12px 16px;font-size:14px;font-weight:600;color:#262626;border-bottom:1px solid #f0f2f5;',
                'display:flex;justify-content:space-between;align-items:center;}',
            '.wf-np-picker-head span{cursor:pointer;color:#8c8c8c;font-size:18px;line-height:1;}',
            '.wf-np-picker-box input[type=text]{margin:12px 16px 0;box-sizing:border-box;width:calc(100% - 32px);height:32px;padding:0 10px;',
                'border:1px solid #dcdfe6;border-radius:4px;font-size:13px;outline:none;}',
            '.wf-np-picker-list{flex:1 1 auto;overflow:auto;margin:10px 16px;}',
            '.wf-np-picker-item{display:flex;align-items:center;gap:8px;font-size:13px;color:#333;line-height:30px;cursor:pointer;}',
            '.wf-np-picker-item:hover{color:#1e9fff;}',
            '.wf-np-picker-empty{color:#999;font-size:12px;text-align:center;padding:24px 0;}',
            '.wf-np-picker-foot{display:flex;justify-content:flex-end;gap:10px;padding:12px 16px;border-top:1px solid #f0f2f5;}'
        ].join('');
        var s = document.createElement('style');
        s.id = 'wf-flow-node-panel-style';
        s.textContent = css;
        document.head.appendChild(s);
    }

    /* ---------- 表单列表缓存（模块级，面板复用） ---------- */
    var formListCache = null;
    function loadFormList(cb) {
        if (formListCache) {
            cb(formListCache);
            return;
        }
        fetch(FORMS_API, {headers: {'Request-By': 'wf-plugin'}})
            .then(function (res) { return res.json(); })
            .then(function (json) {
                formListCache = (json && json.data) || [];
                cb(formListCache);
            })
            .catch(function () { cb([]); });
    }

    var TEMPLATE = [
        '<transition name="wf-np">',
            '<div v-if="visible" class="wf-np">',
                '<div class="wf-np-head">',
                    '<div class="wf-np-title">{{ typeLabel }}<span class="wf-np-sub">{{ node && node.id }}</span></div>',
                    '<button type="button" class="wf-np-close" @click="close">&times;</button>',
                '</div>',
                '<div class="wf-np-tabs">',
                    '<div v-for="tab in activeTabs" :key="tab.key" class="wf-np-tab"',
                        ':class="{active: tab.key === activeTab}" @click="activeTab = tab.key">{{ tab.name }}</div>',
                '</div>',
                '<div class="wf-np-body">',

                    /* 常规配置 */
                    '<div v-show="activeTab === \'basic\'">',
                        '<div class="wf-np-item"><label>唯一编码</label><input type="text" :value="node && node.id" disabled></div>',
                        '<div class="wf-np-item"><label>显示名称</label><input type="text" v-model="form.name" placeholder="节点显示名称"></div>',
                        '<template v-if="isTaskNode">',
                            '<div class="wf-np-item"><label>任务类型</label>',
                                '<select v-model="form.task_type">',
                                    '<option value="0">主办</option>',
                                    '<option value="1">协办</option>',
                                    '<option value="2">抄送</option>',
                                '</select></div>',
                            '<div class="wf-np-item"><label>参与类型</label>',
                                '<select v-model="form.perform_type">',
                                    '<option value="0">普通参与</option>',
                                    '<option value="1">会签</option>',
                                '</select></div>',
                            '<div class="wf-np-item"><label>参与人（表达式 / 用户ID，逗号分隔）</label>',
                                '<div class="wf-np-inline">',
                                    '<input type="text" v-model="form.assignee" placeholder="如 1,2,3 或 ${initiator}">',
                                    '<button type="button" @click="openPicker">选人</button>',
                                '</div></div>',
                            '<div class="wf-np-item"><label>候选用户（逗号分隔）</label>',
                                '<input type="text" v-model="form.candidate_users" placeholder="候选用户ID"></div>',
                            '<div class="wf-np-item"><label>候选组（逗号分隔）</label>',
                                '<input type="text" v-model="form.candidate_groups" placeholder="候选组ID/标识"></div>',
                            '<div class="wf-np-item"><label>候选处理类</label>',
                                '<input type="text" v-model="form.candidate_handler" placeholder="处理类全名"></div>',
                            '<div class="wf-np-item"><label>参与人处理类</label>',
                                '<input type="text" v-model="form.assignment_handler" placeholder="处理类全名"></div>',
                        '</template>',
                    '</div>',

                    /* 表单配置 */
                    '<div v-show="activeTab === \'form\'">',
                        '<div class="wf-np-item"><label>任务表单</label>',
                            '<select v-model="form.form">',
                                '<option value="">未绑定</option>',
                                '<option v-for="f in formList" :key="f.id" :value="f.name">{{ f.display_name || f.name }}</option>',
                            '</select></div>',
                        '<div class="wf-np-tip">绑定表单标识（formBuilder 列表 name），发起/办理时按此渲染 VForm 表单。</div>',
                        '<div class="wf-np-item" style="margin-top:14px;"><label>操作按钮说明</label>',
                            '<div class="wf-np-tip">同意 / 拒绝按钮的显隐由后端 permissions 决定，不存入图 JSON，无需在此配置。</div></div>',
                    '</div>',

                    /* 高级配置 */
                    '<div v-show="activeTab === \'advance\'">',
                        '<div class="wf-np-item"><label>提醒时间（分钟数或表达式）</label>',
                            '<input type="text" v-model="form.reminder_time" placeholder="如 30"></div>',
                        '<div class="wf-np-item"><label>重复提醒间隔（分钟数）</label>',
                            '<input type="text" v-model="form.reminder_repeat" placeholder="如 60"></div>',
                        '<div class="wf-np-item"><label>办理期限（小时数或表达式）</label>',
                            '<input type="text" v-model="form.expire_time" placeholder="如 24"></div>',
                        '<div class="wf-np-item"><label>自动完成</label>',
                            '<select v-model="form.auto_execute">',
                                '<option value="">否</option>',
                                '<option value="1">是</option>',
                            '</select></div>',
                        '<div class="wf-np-item"><label>回调处理类</label>',
                            '<input type="text" v-model="form.callback" placeholder="处理类全名"></div>',
                    '</div>',

                    /* 扩展配置 */
                    '<div v-show="activeTab === \'ext\'">',
                        '<template v-if="isTaskNode">',
                            '<div class="wf-np-item"><label>会签类型（参与类型为会签时生效）</label>',
                                '<select v-model="form.countersign_type">',
                                    '<option value="">无</option>',
                                    '<option value="0">并行会签</option>',
                                    '<option value="1">串行会签</option>',
                                '</select></div>',
                            '<div class="wf-np-item"><label>会签完成条件</label>',
                                '<input type="text" v-model="form.countersign_completion_condition" placeholder="如 ONE_VOTE_VETO 或比例表达式"></div>',
                        '</template>',
                        '<div class="wf-np-item"><label>扩展属性 ext（JSON）</label>',
                            '<textarea v-model="form.extText" rows="6" placeholder=\'{"notify": {"type": "email"}}\'></textarea>',
                            '<div v-if="extError" class="wf-np-error">{{ extError }}</div></div>',
                        '<div class="wf-np-tip">ext 为自由 JSON，引擎透传到节点运行时；节点级自定义消息通知可写 {"notify": {...}}。</div>',
                    '</div>',

                    /* 调度 */
                    '<div v-show="activeTab === \'schedule\'">',
                        '<div class="wf-np-item"><label>提醒调度</label>',
                            '<div class="wf-np-tip">提醒时间 / 重复提醒间隔在「高级配置」设置，由引擎调度器轮询触发节点级提醒。</div></div>',
                        '<div class="wf-np-item"><label>超时调度</label>',
                            '<div class="wf-np-tip">办理期限 / 自动完成在「高级配置」设置，超期任务由引擎调度自动处理并记录轨迹。</div></div>',
                        '<div class="wf-np-item"><label>消息通知与回调</label>',
                            '<div class="wf-np-tip">消息通知与回调经引擎 listener / scheduling 机制执行；节点级自定义通知在「扩展配置」ext 中写 {"notify": {...}}。</div></div>',
                    '</div>',
                '</div>',
                '<div class="wf-np-foot">',
                    '<button type="button" class="wf-np-btn" @click="close">取 消</button>',
                    '<button type="button" class="wf-np-btn primary" @click="confirm">确 定</button>',
                '</div>',
            '</div>',
        '</transition>',

        /* 内嵌选人弹层（picker/search 接口，多选拼接） */
        '<div v-if="pickerShow" class="wf-np-picker">',
            '<div class="wf-np-picker-mask" @click="pickerShow = false"></div>',
            '<div class="wf-np-picker-box">',
                '<div class="wf-np-picker-head">选择人员<span @click="pickerShow = false">&times;</span></div>',
                '<input type="text" v-model="pickerKeyword" @input="searchUsers" placeholder="输入用户名 / 姓名搜索">',
                '<div class="wf-np-picker-list">',
                    '<label v-for="u in pickerResults" :key="u.id" class="wf-np-picker-item">',
                        '<input type="checkbox" :value="u.id" v-model="pickerChecked">',
                        '<span>{{ u.real_name || u.user_name }}（{{ u.user_name }}）</span>',
                    '</label>',
                    '<div v-if="!pickerResults.length" class="wf-np-picker-empty">暂无数据（输入关键字搜索）</div>',
                '</div>',
                '<div class="wf-np-picker-foot">',
                    '<button type="button" class="wf-np-btn" @click="pickerShow = false">取 消</button>',
                    '<button type="button" class="wf-np-btn primary" @click="applyUsers">确 定</button>',
                '</div>',
            '</div>',
        '</div>'
    ].join('');

    var WfFlowNodePanel = {
        name: 'WfFlowNodePanel',
        template: TEMPLATE,
        props: {
            visible: {type: Boolean, default: false},
            node: {type: Object, default: null},
            lf: {type: Object, default: null}
        },
        emits: ['confirm', 'update:visible'],
        data: function () {
            return {
                activeTab: 'basic',
                formList: [],
                extError: '',
                form: {},
                pickerShow: false,
                pickerKeyword: '',
                pickerResults: [],
                pickerChecked: []
            };
        },
        computed: {
            nodeType: function () {
                var t = String((this.node && this.node.type) || '');
                if (t.indexOf(TYPE_PREFIX) === 0) {
                    t = t.slice(TYPE_PREFIX.length);
                }
                return t;
            },
            isEdge: function () {
                return !!(this.node && this.node.sourceNodeId);
            },
            isStart: function () {
                return !this.isEdge && this.nodeType === 'start';
            },
            isEnd: function () {
                return !this.isEdge && this.nodeType === 'end';
            },
            isTaskNode: function () {
                return !this.isEdge && ['task', 'custom', 'sub_process'].indexOf(this.nodeType) !== -1;
            },
            isCondition: function () {
                return !this.isEdge && ['decision', 'fork', 'join'].indexOf(this.nodeType) !== -1;
            },
            typeLabel: function () {
                if (this.isEdge) {
                    return TYPE_NAMES.edge;
                }
                return TYPE_NAMES[this.nodeType] || this.nodeType;
            },
            activeTabs: function () {
                if (this.isStart || this.isEnd) {
                    return [{key: 'basic', name: '常规配置'}];
                }
                if (this.isTaskNode) {
                    return [
                        {key: 'basic', name: '常规配置'},
                        {key: 'form', name: '表单配置'},
                        {key: 'advance', name: '高级配置'},
                        {key: 'ext', name: '扩展配置'},
                        {key: 'schedule', name: '调度'}
                    ];
                }
                /* decision / fork / join / edge */
                return [
                    {key: 'basic', name: '常规配置'},
                    {key: 'ext', name: '扩展配置'}
                ];
            }
        },
        watch: {
            visible: function (v) {
                if (v) {
                    this.fill();
                }
            }
        },
        methods: {
            close: function () {
                this.$emit('update:visible', false);
            },
            trim: function (v) {
                return String(v == null ? '' : v).trim();
            },
            /* 枚举归一化：线上数据可能存 'Major'/'ANY' 等名字枚举，统一映射为引擎数字枚举 */
            enumVal: function (v, map, dft) {
                var s = String(v == null ? '' : v).trim().toLowerCase();
                if (s === '') { return dft; }
                if (map[s] !== undefined) { return map[s]; }
                if (/^[0-9]$/.test(s)) { return s; }
                return dft;
            },
            nodeName: function () {
                var t = this.node && this.node.text;
                if (t && typeof t === 'object') {
                    return String(t.value || '');
                }
                return String(t || '');
            },
            str: function (v, dft) {
                if (v === undefined || v === null || v === '') {
                    return dft || '';
                }
                return String(v);
            },
            fill: function () {
                var props = (this.node && this.node.properties) || {};
                this.form = {
                    id: String((this.node && this.node.id) || ''),
                    name: this.nodeName(),
                    task_type: this.enumVal(props.task_type, {major: '0', minor: '1', cc: '2'}, '0'),
                    perform_type: this.enumVal(props.perform_type, {any: '0', normal: '0', none: '0', countersign: '1'}, '0'),
                    assignee: this.str(props.assignee),
                    candidate_users: this.str(props.candidate_users),
                    candidate_groups: this.str(props.candidate_groups),
                    candidate_handler: this.str(props.candidate_handler),
                    assignment_handler: this.str(props.assignment_handler),
                    form: this.str(props.form),
                    reminder_time: this.str(props.reminder_time),
                    reminder_repeat: this.str(props.reminder_repeat),
                    expire_time: this.str(props.expire_time),
                    auto_execute: props.auto_execute ? '1' : '',
                    callback: this.str(props.callback),
                    countersign_type: this.enumVal(props.countersign_type, {parallel: '0', sequential: '1'}, ''),
                    countersign_completion_condition: this.str(props.countersign_completion_condition),
                    extText: props.ext ? JSON.stringify(props.ext, null, 2) : ''
                };
                this.extError = '';
                this.activeTab = 'basic';
                if (this.isTaskNode) {
                    loadFormList(function (list) {
                        this.formList = list;
                    }.bind(this));
                }
            },
            /* 内嵌选人 */
            openPicker: function () {
                this.pickerKeyword = '';
                this.pickerResults = [];
                this.pickerChecked = [];
                this.pickerShow = true;
            },
            searchUsers: function () {
                var kw = this.pickerKeyword.trim();
                var self = this;
                if (kw === '') {
                    self.pickerResults = [];
                    return;
                }
                fetch(USER_SEARCH_API + encodeURIComponent(kw))
                    .then(function (res) { return res.json(); })
                    .then(function (json) {
                        if (json && json.code === 0) {
                            var lower = kw.toLowerCase();
                            self.pickerResults = (json.data || []).map(function (u) {
                                return {id: u.name, user_name: u.name, real_name: u.display_name};
                            }).filter(function (u) {
                                return String(u.user_name + ' ' + (u.real_name || '')).toLowerCase().indexOf(lower) !== -1;
                            });
                        }
                    })
                    .catch(function () { /* ignore */ });
            },
            applyUsers: function () {
                if (this.pickerChecked.length) {
                    var existing = this.form.assignee.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
                    this.pickerChecked.forEach(function (id) {
                        if (existing.indexOf(id) === -1) {
                            existing.push(id);
                        }
                    });
                    this.form.assignee = existing.join(',');
                }
                this.pickerShow = false;
            },
            /* 确定：校验 ext JSON 后 emit confirm（增量 properties） */
            confirm: function () {
                var ext = null;
                var text = this.trim(this.form.extText);
                if (text !== '') {
                    try {
                        ext = JSON.parse(text);
                    } catch (e) {
                        this.extError = 'JSON 格式错误：' + e.message;
                        return;
                    }
                }
                var patch = {};
                if (this.isTaskNode) {
                    patch.task_type = this.form.task_type;
                    patch.perform_type = this.form.perform_type;
                    patch.assignee = this.trim(this.form.assignee);
                    patch.candidate_users = this.trim(this.form.candidate_users);
                    patch.candidate_groups = this.trim(this.form.candidate_groups);
                    patch.candidate_handler = this.trim(this.form.candidate_handler);
                    patch.assignment_handler = this.trim(this.form.assignment_handler);
                    patch.form = this.trim(this.form.form);
                    patch.reminder_time = this.trim(this.form.reminder_time);
                    patch.reminder_repeat = this.trim(this.form.reminder_repeat);
                    patch.expire_time = this.trim(this.form.expire_time);
                    patch.auto_execute = this.form.auto_execute;
                    patch.callback = this.trim(this.form.callback);
                    patch.countersign_type = this.form.countersign_type;
                    patch.countersign_completion_condition = this.trim(this.form.countersign_completion_condition);
                }
                if (ext !== null) {
                    patch.ext = ext;
                }
                this.$emit('confirm', {
                    id: this.form.id,
                    isEdge: this.isEdge,
                    text: this.trim(this.form.name),
                    properties: patch
                });
                this.close();
            }
        }
    };

    injectStyle();
    window.WfFlowNodePanel = WfFlowNodePanel;
})();
