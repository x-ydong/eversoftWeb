<template>
  <div id="executeReport" v-loading="mainLoading" class="title_select">
    <div class="color_option_head">
      <div class="left_head">
        <span> 生产人员与设备</span>
      </div>
      <div class="rigth_head">
        <div class="title_label border_label ml-15" @click="record">
          档案/模具
        </div>
        <div class="title_label border_label ml-15" @click="showSop">SOP</div>
        <div
          class="title_label border_label ml-15"
          @click="$emit('workRecord')"
        >
          报工历史
        </div>
        <div class="title_label ml-15">
          {{ selectedMach.deptName || "印刷车间" }}
        </div>
        <el-select
          v-model="activeProcess"
          size="mini"
          placeholder="工艺"
          class="option_input ml-15 select_width"
          value-key="id"
          clearable
          @change="processChange"
        >
          <el-option
            v-for="item in processList"
            :key="item.id"
            :label="item.name"
            :value="item"
          />
        </el-select>
        <el-select
          v-model="activeMachine"
          size="mini"
          placeholder="印刷设备"
          class="option_input ml-15 select_width"
          value-key="id"
          filterable
          @change="machChange"
        >
          <el-option
            v-for="item in machineList"
            :key="item.id"
            :label="item.name"
            :value="item"
          />
        </el-select>
      </div>
    </div>
    <div class="mach_content">
      <div class="mach_content_left">
        <div class="top_machine border_box">
          <div class="machine_img">
            <el-image :src="machineDetails.image">
              <div slot="error" class="image-slot">
                <i class="el-icon-picture-outline" />
              </div>
            </el-image>
            <div class="machine_progress_box">
              <div>负载</div>
              <div class="machine_progress">
                <el-progress
                  color="#22fd5a"
                  :show-text="false"
                  :stroke-width="11"
                  :percentage="machineDetails.load"
                />
              </div>
              <div>{{ machineDetails.load }}%</div>
            </div>
          </div>
          <div class="machine_state">
            <ul>
              <li>
                <div class="state_label">设备状态</div>
                <div class="state_value">
                  {{ machineDetails.machindeState }}
                  <!-- <span v-show="item.unit">&nbsp;{{ item.unit }}</span> -->
                </div>
              </li>
              <li
                v-for="(item,index) in machineDetails.machindeStates"
                :key="index"
              >
                <div
                  class="state_label"
                  :style="{ backgroundColor: item.color }"
                >
                  {{ item.label }}
                </div>
                <div class="state_value">
                  {{ item.value }}
                </div>
              </li>
            </ul>
          </div>
        </div>
        <div class="bot_people border_box">
          <ul class="bot_people_ul">
            <li
              v-for="item in machFinish.wagesItems"
              :key="item.id"
              class="bot_peopleItem"
            >
              <div>{{ item.peopleName }}</div>
              <div>日:{{ item.dayWages }}</div>
              <div>周:{{ item.weekWages }}</div>
              <div>月:{{ item.monthWages }}</div>
            </li>
          </ul>
        </div>
      </div>
      <div class="mach_content_right">
        <div class="mach_task_info">
          <div class="task_info_left">
            <div class="info_left_item info_left_code border_box">
              <div>
                <div class="product_code">{{ task.workCode }}</div>
                <div class="product_name">{{ task.customerName }}</div>
              </div>
              <div class="product_craft">{{ task.title || "------" }}</div>
            </div>
            <div class="info_left_item border_box">
              <div class="info_table_label">
                <div class="table_label_item">纸张名称</div>
                <div class="table_label_item">小料尺寸</div>
                <div class="table_label_item">{{ task.businessType=='GRAVURE'?'成活尺寸':'' }}</div>
                <div class="table_label_item" />
                <div class="table_label_item" />
              </div>
              <div class="info_table_value">
                <el-tooltip
                  class="item"
                  effect="dark"
                  :content="task.paper"
                  placement="top-start"
                >
                  <div class="table_value_item">{{ task.paper }}</div>
                </el-tooltip>
                <el-tooltip
                  class="item"
                  effect="dark"
                  :content="task.materialSpec"
                  placement="top-start"
                >
                  <div class="table_value_item">{{ task.materialSpec }}</div>
                </el-tooltip>
                <div class="table_value_item">{{ task.businessType=='GRAVURE' ? task.moldingSize:'' }}</div>
                <div class="table_value_item" />
                <div class="table_value_item" />
              </div>
            </div>
            <div class="info_left_item border_box">
              <div class="info_table_label">
                <div class="table_label_item">印色信息</div>
                <div class="table_label_item">成品名称</div>
                <div class="table_label_item">成品尺寸</div>
                <div class="table_label_item" />
                <div class="table_label_item" />
              </div>
              <div class="info_table_value">
                <el-tooltip
                  class="item"
                  effect="dark"
                  :content="task.colorStr"
                  placement="top-start"
                >
                  <div class="table_value_item">{{ task.colorStr }}</div>
                </el-tooltip>
                <el-tooltip
                  class="item"
                  effect="dark"
                  :content="task.prodName"
                  placement="top-start"
                >
                  <div class="table_value_item">{{ task.prodName }}</div>
                </el-tooltip>
                <el-tooltip
                  class="item"
                  effect="dark"
                  :content="task.prodSpec"
                  placement="top-start"
                >
                  <div class="table_value_item">{{ task.prodSpec }}</div>
                </el-tooltip>
                <div class="table_value_item" />
                <div class="table_value_item" />
              </div>
            </div>
          </div>
          <div class="task_info_right">
            <div class="info_right_item time_valuelang">
              <div class="right_item_row">
                <div class="right_item_label">计划开始</div>
                <div class="right_item_value border_box">{{ task.start }}</div>
              </div>
              <div class="right_item_row">
                <div class="right_item_label">计划完成</div>
                <div class="right_item_value border_box">{{ task.end }}</div>
              </div>
              <div class="right_item_row">
                <div class="right_item_label">点击准备</div>
                <div class="right_item_value border_box">
                  {{ task.readyModified }}
                </div>
              </div>
              <div class="right_item_row">
                <div class="right_item_label">点击开工</div>
                <div class="right_item_value border_box">
                  {{ task.beginModified }}
                </div>
              </div>
            </div>
            <div class="info_right_item">
              <div class="right_item_row">
                <div class="right_item_label">准备阶段停机</div>
                <div class="right_item_value border_box">
                  <span>{{
                    machineTimeData.readyShutDown
                      ? machineTimeData.readyShutDown + "min"
                      : ""
                  }}</span>
                  <div class="item_value_state">采</div>
                </div>
              </div>
              <div class="right_item_row">
                <div class="right_item_label">准备阶段空转</div>
                <div class="right_item_value border_box">
                  <span>{{
                    machineTimeData.readyIdle
                      ? machineTimeData.readyIdle + "min"
                      : ""
                  }}</span>
                  <div class="item_value_state">采</div>
                </div>
              </div>
              <div class="right_item_row">
                <div class="right_item_label">准备阶段运作</div>
                <div class="right_item_value border_box">
                  <span>{{
                    machineTimeData.readyOperation
                      ? machineTimeData.readyOperation + "min"
                      : ""
                  }}</span>
                  <div class="item_value_state">采</div>
                </div>
              </div>
              <div class="right_item_row">
                <div class="right_item_label">准备阶段耗时</div>
                <div class="right_item_value border_box">
                  <span>{{
                    machineTimeData.readyUseTime
                      ? machineTimeData.readyUseTime + "min"
                      : ""
                  }}</span>
                </div>
              </div>
            </div>
            <div class="info_right_item">
              <div class="right_item_row">
                <div class="right_item_label">生产阶段停机</div>
                <div class="right_item_value border_box">
                  <span>{{
                    machineTimeData.productionShutDown
                      ? machineTimeData.productionShutDown + "min"
                      : ""
                  }}</span>
                  <div class="item_value_state">采</div>
                </div>
              </div>
              <div class="right_item_row">
                <div class="right_item_label">生产阶段空转</div>
                <div class="right_item_value border_box">
                  <span>{{
                    machineTimeData.productionIdle
                      ? machineTimeData.productionIdle + "min"
                      : ""
                  }}</span>
                  <div class="item_value_state">采</div>
                </div>
              </div>
              <div class="right_item_row">
                <div class="right_item_label">生产阶段运作</div>
                <div class="right_item_value border_box">
                  <span>{{
                    machineTimeData.productionOperation
                      ? machineTimeData.productionOperation + "min"
                      : ""
                  }}</span>
                  <div class="item_value_state">采</div>
                </div>
              </div>
              <div class="right_item_row">
                <div class="right_item_label">生产阶段耗时</div>
                <div class="right_item_value border_box">
                  <span>{{
                    machineTimeData.productionUseTime
                      ? machineTimeData.productionUseTime + "min"
                      : ""
                  }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="mach_times">
          <!-- 如果数量大于7条  高度需要减去6px 滚动条高度 -->
          <div
            v-for="(item, index) in machReadyEvent"
            :key="item.id"
            class="mach_times_item border_box"
          >
            <div class="times_item_label">{{ item.name }}</div>
            <div class="times_item_value">
              <div class="value_unit">
                单位:
                <span>min</span>
              </div>
              <div class="value_input">
                <el-input
                  v-model="item.time"
                  oninput="value=value.replace(/[^\d]/g,'')"
                  @focus="focusInput('machReadyEvent', 'time', index)"
                />
              </div>
            </div>
          </div>
        </div>
        <div class="mach_data_collection">
          <div
            v-infinite-scroll="loadGetmachParse"
            infinite-scroll-delay="500"
            infinite-scroll-distance="100"
            infinite-scroll-immediate="false"
            class="data_collection_top"
          >
            <div
              v-for="(item, index) in machParse"
              :key="index"
              class="collection_item"
            >
              <div class="row_left">
                <div
                  :class="{
                    state_beyond: item.result === 0,
                    state_null: item.result === 1,
                    state_stop: item.result === 2,
                  }"
                  class="row_state"
                >
                  {{
                    item.result === 0 ? "运" : item.result === 1 ? "空" : "停"
                  }}
                </div>
                <div class="row_tiem">
                  <div>
                    始: <span>{{ item.begin }}</span>
                  </div>
                  <div>
                    终: <span>{{ item.end }}</span>
                  </div>
                </div>
              </div>
              <div class="row_rigth">
                <div class="row_btns">
                  <div class="btns_left">
                    <div
                      v-for="errorItem in item.errors"
                      :key="errorItem.id"
                      :class="errorItem.activeBtn ? 'active_color_btn' : ''"
                      @click="errorItemClick(errorItem)"
                    >
                      {{ errorItem.name }}
                    </div>
                  </div>
                  <div class="btns_rigth">
                    <div class="btns_rigth_select">
                      <el-select
                        v-model="item.errorsSelectValue"
                        placeholder="其他"
                        multiple
                        collapse-tags
                      >
                        <el-option
                          v-for="el in item.errorsSelect"
                          :key="el.id"
                          :label="el.name"
                          :value="el.id"
                        />
                      </el-select>
                    </div>
                    <div
                      class="btns_rigth__ok"
                      @click="machParseItemSave(item)"
                    >
                      <div>确认</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="data_collection_errbtn">
            <div class="collection_errbtn_state state_beyond">超</div>
            <div class="collection_errbtn_label">超损不良原因报工</div>
            <div class="collection_errbtn_select">
              <el-select
                v-model="task.overLossReasonIds"
                multiple
                placeholder="请选择"
              >
                <el-option
                  v-for="item in machDamage"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                />
              </el-select>
            </div>
          </div>
        </div>
        <div class="mach_operating_button">
          <div class="operating_button_left">
            <div class="button_left_item border_box">
              <div class="left_item_title">折损</div>
              <div class="left_item_content">
                <div class="content_top">
                  <div>
                    计划:
                    <span>{{ task.planLossNumber }}</span>
                  </div>
                  <div>
                    累计:
                    <span>{{ task.lossTotal }}</span>
                  </div>
                </div>
                <div class="content_input">
                  <div>本次:</div>
                  <el-input
                    v-model="task.loss"
                    oninput="value=value.replace(/[^\d]/g,'')"
                    @focus="focusInput('task', 'loss')"
                    @change="lossChange"
                  />
                </div>
              </div>
            </div>
            <div class="button_left_item border_box">
              <div class="left_item_title">完成</div>
              <div class="left_item_content">
                <div class="content_top">
                  <div>
                    计划:
                    <span>{{ task.planFinishNumber }}</span>
                  </div>
                  <div>
                    累计:
                    <span>{{ task.finishTotal }}</span>
                  </div>
                </div>
                <div class="content_input">
                  <div>本次:</div>
                  <el-input
                    v-model="task.finish"
                    oninput="value=value.replace(/[^0-9.]/g,'')"
                    @focus="focusInput('task', 'finish')"
                  />
                </div>
              </div>
            </div>
            <div class="button_left_item border_box">
              <div class="left_item_title">操作人</div>
              <div class="left_item_content">
                <div class="content_top content_top_peoples">
                  <el-select
                    ref="taskPeoples"
                    v-model="task.peoples"
                    size="mini"
                    popper-class="peoples-select"
                    multiple
                    placeholder="请选择操作人"
                    @visible-change="queryOpter"
                  >
                    <el-option
                      v-for="item in opters"
                      :key="item.id"
                      :label="item.username"
                      :value="item.id"
                    />
                  </el-select>
                </div>
              </div>
            </div>
          </div>
          <div class="operating_button_right">
            <div
              v-permission="['admin', 'planprint:cancelFinish']"
              class="button_right_item"
              @click="cancelStart"
            >
              {{ task.state === 2 ? "取消开工" : "取消准备" }}
            </div>
            <div class="button_right_item" @click="startWork">点击开工</div>
            <div
              v-permission="['admin', 'planprint:end']"
              class="button_right_item"
              @click="finishWork"
            >
              确定上报
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- pdf弹窗 -->
    <div v-if="pdf.show" class="pdf-block">
      <div class="pdf-embed">
        <div class="close-pdf" @click="closePDF">
          <el-button icon="el-icon-close" circle />
        </div>
        <embed v-if="pdf.show" :src="pdf.current" width="800" height="100%">
      </div>
      <div class="pdf-footer">
        <el-button
          :disabled="pdf.count === 0"
          icon="el-icon-arrow-left"
          circle
          @click="handlePre"
        />
        <el-button
          :disabled="pdf.count === pdf.files.length - 1"
          icon="el-icon-arrow-right"
          circle
          @click="handleNext"
        />
      </div>
    </div>
    <!-- 数字软键盘组件 -->
    <div v-show="keyBoardShow" ref="simpleKeyboard" class="keyboard-mask">
      <SimpleKeyboard
        :key-board-value="keyBoardValue"
        @onChange="onChange"
        @onKeyPress="onKeyPress"
      />
    </div>
  </div>
</template>

<script>
import axios from "axios";
import SimpleKeyboard from '../../components/SimpleKeyboard.vue'
import request from '@/utils/request'
import qs from 'qs'
import mesMethods from '@/api/production/mes-print'
import { saveMachPlans } from '@/api/production/plan'
export default {
  components: {
    SimpleKeyboard
  },
  props: {
    tooltipDisabled: {
      required: true,
      type: Boolean
    },
    // 对接api地址
    modelApi: {
      required: true,
      type: Array
    },
    // 设备下拉框
    machineList: {
      required: true,
      type: Array
    },
    selectedMach: {
      required: true,
      type: Object
    },
    // 工艺下拉框
    processList: {
      required: true,
      type: Array
    },
    // 选中的工艺
    selectedProcess: {
      required: true,
      type: Object
    }
  },
  data() {
    return {
      // 选中的设备,如果需要用到选中设备使用selectedMach,emit中会修改父组件传值,activeMachine只是为了不直接修改父组件
      activeMachine: {},
      // 选中的工艺,如果需要用到选中设备使用selectedMach,emit中会修改父组件传值,activeMachine只是为了不直接修改父组件
      activeProcess: {},
      mainLoading: false,
      // 当前设备任务信息
      task: {
        afterRemark: '',
        beginModified: null,
        colorStr: '',
        colors: null,
        customerName: '',
        deputyPeoples: null,
        dieId: null,
        end: '',
        finish: null,
        finishTotal: null,
        formRemark: null,
        loss: null,
        lossTotal: null,
        machId: '',
        materialSpec: '',
        paper: '',
        parentUsedTime: null,
        partId: '',
        partName: '',
        peoples: [],
        planPrintId: '',
        planFinishNumber: null,
        planLossNumber: null,
        processDesc: '',
        processId: '',
        processName: '',
        prodId: '',
        prodName: '',
        prodSpec: '',
        setNo: null,
        start: '',
        state: null,
        title: '',
        usedTime: null,
        usedTimeTotal: null,
        workAfterId: '',
        workCode: '',
        workFormId: null,
        workId: '',
        overLossReasonIds: '',
        machReadyEvents: '',
        readyModified: ''
      },
      taskCopy: {
        afterRemark: '',
        beginModified: null,
        colorStr: '',
        colors: null,
        customerName: '',
        deputyPeoples: null,
        dieId: null,
        end: '',
        finish: null,
        finishTotal: null,
        formRemark: null,
        loss: null,
        lossTotal: null,
        machId: '',
        materialSpec: '',
        paper: '',
        parentUsedTime: null,
        partId: '',
        partName: '',
        peoples: [],
        planPrintId: '',
        planFinishNumber: null,
        planLossNumber: null,
        processDesc: '',
        processId: '',
        processName: '',
        prodId: '',
        prodName: '',
        prodSpec: '',
        setNo: null,
        start: '',
        state: null,
        title: '',
        usedTime: null,
        usedTimeTotal: null,
        workAfterId: '',
        workCode: '',
        workFormId: null,
        workId: '',
        overLossReasonIds: '',
        machReadyEvents: '',
        readyModified: ''
      },
      // 操作人下拉框数据
      opters: [],
      // machineTimeData定时器
      machineTimer: null,
      // 右上角时间数据采集
      machineTimeData: {
        productionIdle: '',
        productionOperation: '',
        productionShutDown: '',
        productionUseTime: '',
        readyIdle: '',
        readyOperation: '',
        readyShutDown: '',
        readyUseTime: ''
      },
      machineTimeDataCopy: {
        productionIdle: '',
        productionOperation: '',
        productionShutDown: '',
        productionUseTime: '',
        readyIdle: '',
        readyOperation: '',
        readyShutDown: '',
        readyUseTime: ''
      },
      // 设备绑定准备事件下拉框
      machReadyEvent: [],
      // 设备绑定超损不良原因下拉框
      machDamage: [],
      // 设备数采解析分页数据
      machParse: [],
      // machParse定时器
      machParseTimer: null,
      machParseParams: {
        size: 10,
        current: 1,
        machId: ''
      },
      // 数据总数
      machParseTotal: 0,
      // 左下角设备人员
      machFinish: {},
      // 设备详细数据
      machineDetails: {
        image: '',
        load: 0,
        machindeState:'关机'
      },
      // 设备详细数据定时器
      getKanChineTimer: null,
      // 查看刀模
      pdf: {
        show: false,
        current: 0,
        files: [],
        count: 0
      },
      // 当前要输入的输入框
      activeInput: {},
      // 软键盘的值
      keyBoardValue: '',
      // 是否显示软键盘
      keyBoardShow: false
    }
  },
  watch: {
    // 工艺选择改变时
    selectedProcess: {
      handler(val) {
        if (val) {
          this.activeProcess = { ...this.selectedProcess }
        }
      },
      deep: true
    },
    // selectedMach选中设备改变时
    selectedMach: {
      handler(val) {
        if (val) {
          this.activeMachine = { ...this.selectedMach }
          this.machParseParams.current = 1
          this.getTask()
        }
      },
      deep: true
    }
  },
  mounted() {
    // tabs切换显示时
    // 赋值父组件传过来的选中工艺
    if (this.selectedProcess.id) {
      this.activeProcess = { ...this.selectedProcess }
    }
    // 赋值父组件传过来的选中设备
    if (this.selectedMach.id) {
      this.activeMachine = { ...this.selectedMach }
      this.getTask()
    }
    window.addEventListener('click', this.closeKeyBoar)
  },
  beforeDestroy() {
    clearInterval(this.getKanChineTimer)
    clearInterval(this.machineTimer)
    clearInterval(this.machParseTimer)
    window.removeEventListener('click', this.closeKeyBoar)
  },
  methods: {
    // 判断点击是否是虚拟键盘,不是且不是输入框就关闭虚拟键盘 并清除绑定值
    closeKeyBoar(e) {
      const flag = this.$refs.simpleKeyboard.contains(e.target)
      if (!flag && e.target.localName !== 'input') {
        this.activeInput = {}
        this.keyBoardValue = ''
        this.keyBoardShow = false
      }
    },
    // 输入框获取焦点
    focusInput(data, key, index) {
      this.activeInput = {
        data,
        key,
        index
      }
      if (index !== null && index !== undefined) {
        this.keyBoardValue = this[data][index][key]
          ? this[data][index][key] + ''
          : ''
      } else {
        this.keyBoardValue = this[data][key] ? this[data][key] + '' : ''
      }
      this.keyBoardShow = true
    },
    // 软键盘输入事件
    onChange(val) {
      const { data, index, key } = this.activeInput
      // 有两种字段的输入框,此处判断index有则为数组内的的输入框arr[index][key],无就是对象内的输入框task[key]
      if (index !== null && index !== undefined) {
        this[data][index][key] = val || 0
        this.keyBoardValue = this[data][index][key]
      } else {
        this[data][key] = val || 0
        this.keyBoardValue = this[data][key]
      }
    },
    // 软键盘点击事件
    onKeyPress(button) {
      if (button === '{enter}') {
        this.activeInput = {}
        this.keyBoardValue = ''
        this.keyBoardShow = false
      }
    },
    // 工艺改变
    processChange(e) {
      this.$emit('selectProcessChange', e)
    },
    // 设备改变通知父组件修改
    machChange(e) {
      this.$emit('selectedMachChange', e)
    },
    // 获取设备任务信息
    async getTask() {
      this.mainLoading = true
      const res = await mesMethods.detail(this.selectedMach.id)
      if (res) {
        if (res.success) {
          if (res.data.content) {
            this.task = res.data.content
            if (this.task.businessType == 'GRAVURE') {
              this.$set(this.task, 'finish', 0)
            }
            this.handlLoss()
          } else {
            this.task = { ...this.taskCopy }
          }
          this.getMachReadyEvent()
          this.getMachDamage()
          this.getMachFinish()
          this.getChine()
          // 下面三个轮询调用  先调用一次
          clearInterval(this.getKanChineTimer)
          clearInterval(this.machineTimer)
          clearInterval(this.machParseTimer)

          this.getKanChine()
          this.getKanChineTimer = setInterval(() => {
            this.getKanChine()
          }, 6000)

          this.getMachineTime()
          this.machineTimer = setInterval(() => {
            this.getMachineTime()
          }, 30000)

          this.parseMachineException()
          this.getmachParse()
          this.machParseTimer = setInterval(() => {
            this.parseMachineException()
            this.getmachParse()
          }, 30000)
          this.mainLoading = false
        } else {
          this.mainLoading = false
        }
      }
    },
    // 查看sop
    async showSop() {
      if (!this.task.workId) {
        this.$message({
          message: '当前没有任务',
          type: 'warning'
        })
        return
      }
      const res = await mesMethods.getWork(this.task.workId)
      if (res.success) {
        let i = 0
        res.data.content.parts.some((item, index) => {
          if (this.task.partId === item.id) {
            i = index
            return true
          }
        })
        const params = {
          currentPart: res.data.content.parts[i],
          pricingFormingDtoList: res.data.content.formings,
          prodName: res.data.content.prodName,
          workCode: res.data.content.code,
          state: res.data.content.state
        }
        params.currentPart = Object.assign(params.currentPart, {
          pricingPrepressDtoList: params.currentPart.prepressDtos,
          pricingPrintDtoList: params.currentPart.printDtos,
          pricingAfterDtoList: params.currentPart.afterDtos
        })
        this.$emit('sopDialog', params, this.task.processName)
      }
    },
    // 查看档案
    record() {
      if (this.task.dieImgPath) {
        this.pdf.files = 1
        this.pdf.current = this.task.dieImgPath
        this.pdf.show = true
      } else {
        this.$message({
          message: '暂无文件',
          type: 'warning'
        })
      }
    },
    // 获取操作人
    queryOpter(expansion) {
      if (expansion === false) return
      mesMethods.queryOptioner(this.selectedMach.id).then((res) => {
        if (res.success) {
          this.opters = res.data.content
          return
          // 操作人 = 默认为登录的用户优先 + 机器绑定人+排班绑定人员 + 手动选择的
          let arr = []
          // 判断登录用户是否在下拉选项中
          if (
            this.opters.filter(
              (item) => item.id === this.$store.state.user.user.id
            ).length > 0
          ) {
            arr = [this.$store.state.user.user.id]
          }
          // 判断是否有机器绑定和排班绑定人（通过workDefault字段判断）
          if (this.opters.filter((item) => item.workDefault).length > 0) {
            arr = [
              ...arr,
              ...this.opters
                .filter((item) => item.workDefault)
                .map((item) => item.id)
            ]
          }
          // 判断是否有手动选择的
          if (this.task) {
            if (this.task.peoples && this.task.peoples.length > 0) {
              arr = [...arr, ...this.task.peoples]
            }
            this.task.peoples = [...new Set(arr)]
          }
        }
      })
    },
    // 折损计算
    handlLoss() {
      if (this.task) {
        this.task.loss = 0
        // 套数:套数计划-套数累计-折损累计-折损实际
        this.task.finish =
          (this.task.planFinishNumber || 0) -
          (this.task.finishTotal || 0) -
          (this.task.lossTotal || 0) -
          (this.task.loss || 0)
      }
    },
    // 折损数值变化计算完成数
    lossChange(val) {
      this.task.finish =
        (this.task.planFinishNumber || 0) -
        (this.task.finishTotal || 0) -
        (this.task.lossTotal || 0) -
        (this.task.loss || 0)
    },
    // 获取设备负责人员数据
    async getMachFinish() {
      const res = await mesMethods.getMachFinish(this.selectedMach.id)
      if (res.success) {
        this.machFinish = res.data.content
      }
    },
    /* 获取设备图片等信息 */
    async getChine() {
      const res = await mesMethods.getChine(this.selectedMach.id)
      if (res.success) {
        Object.assign(this.machineDetails, res.data.content)
      }
    },
    // 获取设备数据采集信息
    async getKanChine() {
      clearInterval(this.facilityDataTimer);
      this.machineDetails.machindeState = "关机";
      this.machineDetails.machindeStates = [];
      // if (this.selectedMach.boxCode) {
        /* ${this.selectedMach.boxCode} */
        axios
          .get(
            `${window.InstrumentData_URL}/getdata?boxcode=301022062456`
          )
          .then((res) => {
            if (res.data.success) {
              Object.keys(res.data.data).forEach((key) => {
                console.log(res.data.data[key],'///node_modules');
                if (key == "设备状态") {
                  this.machineDetails.machindeState = res.data.data[key];
                } else if(key == "负载"){
                  this.machineDetails.load = res.data.data[key];
                } else {
                  if(this.machineDetails.machindeStates.length < 8){
                    this.machineDetails.machindeStates.push({
                      value:res.data.data[key],
                      label:key
                    })
                  }
                }
              });
            }
          });
      // }
      this.facilityDataTimer = setTimeout(() => {
        this.getKanChine();
        this.getEnvironmentInfo();
      }, 6000);
    },
    // 获取右上角数据采集
    async getMachineTime() {
      // 如果没有任务 差不到数据 直接赋值空
      if (!this.task.planPrintId) {
        this.machineTimeData = { ...this.machineTimeDataCopy }
        return
      }
      const res = await mesMethods.getMachineTime(
        this.selectedMach.id,
        this.task.planPrintId
      )
      if (res.success) {
        if (res.data.content) {
          this.machineTimeData = res.data.content
        } else {
          this.machineTimeData = { ...this.machineTimeDataCopy }
        }
      }
    },
    // 设备绑定准备事件
    async getMachReadyEvent() {
      const res = await mesMethods.getMachReadyEvent(this.selectedMach.id)
      if (res.success) {
        if (res.data.content) {
          res.data.content.forEach((item) => {
            item.time = 0
            item.eventId = item.id
            item.eventName = item.name
          })
          this.machReadyEvent = res.data.content
        } else {
          this.machReadyEvent = []
        }
      }
    },
    // 报工设备超损不良原因下拉框
    async getMachDamage() {
      const res = await mesMethods.getMachDamage(this.selectedMach.id)
      if (res.success) {
        if (res.data.content) {
          this.machDamage = res.data.content
        } else {
          this.machDamage = []
        }
      }
    },
    // 右侧中间任务 滚动底部懒加载
    async loadGetmachParse() {
      // 如果页数乘条数大于 后端返回的总条数 就不再请求懒加载
      if (
        this.machParseTotal <
        this.machParseParams.current * this.machParseParams.size
      ) {
        return
      }

      this.machParseParams.current += 1
      this.machParseParams.machId = this.selectedMach.id
      this.parseMachineException()
      const res = await mesMethods.getmachParse(this.machParseParams)
      if (res.success) {
        this.machParseTotal = res.data.totalElements
        if (res.data.content) {
          res.data.content.forEach((item) => {
            // 右侧其他下拉框数据源
            item.errorsSelect = []
            // 右侧其他下拉框选中值
            item.errorsSelectValue = []
            if (item.errors) {
              // 如果超过6个 页面展示不下 其余的放到其他下拉框内进行选择  确定时过滤合并
              if (item.errors.length > 2) {
                item.errorsSelect = item.errors.slice(2, item.errors.length)
                item.errors = item.errors.slice(0, 2)
              }

              item.errors.forEach((ele) => {
                ele.activeBtn = false
              })
            }
          })

          this.machParse = [...this.machParse, ...res.data.content]
        }
      }
    },
    // 右侧中间任务调用前调用
    async parseMachineException() {
      const res = await mesMethods.parseMachineException(this.selectedMach.id)
      // console.log(res)
    },
    // 获取右侧中间任务
    async getmachParse() {
      this.machParseParams.current = 1
      this.machParseParams.machId = this.selectedMach.id
      const res = await mesMethods.getmachParse(this.machParseParams)
      if (res.success) {
        this.machParseTotal = res.data.totalElements
        if (res.data.content) {
          res.data.content.forEach((item) => {
            // 右侧其他下拉框数据源
            item.errorsSelect = []
            // 右侧其他下拉框选中值
            item.errorsSelectValue = []
            if (item.errors.length > 0) {
              // 如果超过6个 页面展示不下 其余的放到其他下拉框内进行选择  确定时过滤合并
              if (item.errors.length > 2) {
                item.errorsSelect = item.errors.slice(2, item.errors.length)
                item.errors = item.errors.slice(0, 2)
              }

              item.errors.forEach((ele) => {
                ele.activeBtn = false
              })
            }
          })

          this.machParse = res.data.content
        } else {
          this.machParse = []
        }
      }
    },
    // 右侧中间任务点击操作按钮
    errorItemClick(row) {
      this.$set(row, 'activeBtn', !row.activeBtn)
      this.machParse.forEach((item) => {
        // 代表当前有选中的下拉框数据 关闭此处数据定时器
        if (item.errorsSelectValue) {
          clearInterval(this.machParseTimer)
          return
        }
        if (item.errors.length > 0) {
          item.errors.some((ele) => {
            // 代表当前有选中的按钮,关闭此处数据定时器
            if (ele.activeBtn) {
              clearInterval(this.machParseTimer)
              return true
            }
          })
        }
      })
    },
    // 右侧中间任务点击确认
    async machParseItemSave(row) {
      // 由于页面效果把errors分成了两部分 保存前需要把两部分选中的 合并一个数据给后端
      const error = [...row.errorsSelectValue]
      row.errors.forEach((item) => {
        if (item.activeBtn) {
          error.push(item.id)
        }
      })
      row.reasonIds = error
      if (row.reasonIds < 1) {
        this.$message({
          message: '请选择原因',
          type: 'warning'
        })
        return
      }
      const res = await mesMethods.machParseSave(row)
      if (res.success) {
        this.$message({
          message: '保存成功！',
          type: 'success'
        })
        // 轮询调用  先调用一次
        this.parseMachineException()
        this.getmachParse()
        clearInterval(this.machParseTimer)
        // 确认之后重新打开定时器
        this.machParseTimer = setInterval(() => {
          this.parseMachineException()
          this.getmachParse()
        }, 30000)
      }
    },
    // 取消准备
    async cancelStart() {
      if (!this.task.planPrintId) {
        this.$message({
          message: '当前没有任务',
          type: 'warning'
        })
        return
      }
      const res = await mesMethods.cancelFinish(this.task.planPrintId)
      if (res.success) {
        this.$message.success('取消成功')
        this.getTask()
      }
    },
    // 点击开工
    async startWork() {
      if (!this.task.planPrintId) {
        this.$message({
          message: '该设备暂无任务',
          type: 'warning'
        })
        return
      }
      if (this.task.state === 1) {
        const res = await mesMethods.work({
          machId: this.selectedMach.id,
          planId: this.task.planPrintId
        })
        if (res.success) {
          this.task = res.data.content
          this.getTask()
          this.$message({
            message: '开工成功',
            type: 'success'
          })
        }
      } else {
        this.$message({
          message: '该任务正在生产中',
          type: 'success'
        })
      }
    },
    // 报工
    finishWork() {
      // 折损累计+本次 如果大于计划折损数,必选折损原因
      if (Number(this.task.loss) > 0) {
        if (
          Number(this.task.loss) + Number(this.task.lossTotal) >
            Number(this.task.planLossNumber) &&
          !this.task.overLossReasonIds
        ) {
          console.log('超损了')
          this.$message({
            message: '请选择超损不良原因',
            type: 'warning'
          })
          return
        }
      }

      this.task.machReadyEvents = [...this.machReadyEvent]
      if (this.task.workId) {
        const reg = /^[0-9][0-9]*$/
        try {
          Object.keys(this.task).forEach((key) => {
            if (key === 'loss') {
              if (this.task[key] === '' || Number(this.task[key]) >= 0) {
                this.task[key] = Number(this.task[key]) || ''
              } else {
                throw new Error('折损数格式不对')
              }
            }
            if (key === 'finish') {
              if (this.task[key] === '' || reg.test(Number(this.task[key]))) {
                this.task[key] = Number(this.task[key]) || ''
              } else {
                // throw new Error('完成数格式不对')
              }
            }
          })
          if (!this.task.peoples) {
            throw new Error('操作人不能为空')
          }
          mesMethods.finish(this.task).then((res) => {
            if (res.success) {
              this.$message.success('已报工！')
              if(this.selectedMach.boxCode){
                this.operationAbutment(this.selectedMach.boxCode,this.task.planId,'开工')
              }
              this.saveMach()
              if (this.ModelApi) {
                this.ModelApi.some((el) => {
                  // 完成
                  if (el.triggerNode === 'FINISH') {
                    const params = {
                      planId: this.task.planPrintId,
                      group: 'PRINT'
                    }
                    this.getApi({ url: el.url, params })
                    return true
                  }
                })
              }
              this.getTask()
              this.currentTask = null
            }
          })
        } catch (err) {
          return this.$message.warning(`${err.message}`)
        }
      } else {
        this.$message({
          message: '当前没有任务',
          type: 'warning'
        })
      }
    },
    // 调用模块接口
    getApi(data) {
      request({
        url: `${data.url}?${qs.stringify(data.params, { indices: false })}`,
        method: 'get'
      }).then((res) => {
        console.log('我调用了', res)
      })
    },
    // 报工成功调用
    async saveMach() {
      const params = {
        machId: this.selectedMach.id,
        group: 'PRINT'
      }
      const res = await saveMachPlans(params)
      if (res.success) {
        console.log(res)
      }
    },
    operationAbutment(boxcode,planId,type){
      axios(`${window.InstrumentData_URL}/${type=='准备'?'ready':'finish'}?boxcode=${boxcode}&planid=${planId}`);
    }
  }
}
</script>

<style lang="scss" scoped>
@import "@/assets/styles/pageStyle/mes-main-header.scss";
*::-webkit-scrollbar {
  width: 15px;
  height: 15px;
}
*::-webkit-scrollbar-button {
  width: 0px;
  height: 0px;
  display: none;
}
*::-webkit-scrollbar-corner {
  background-color: transparent;
}
*::-webkit-scrollbar-thumb {
  border: 4px solid rgba(0, 0, 0, 0);
  height: 6px;
  border-radius: 25px;
  background-clip: padding-box;
  background-color: rgba(0, 0, 0, 0.3);
}
// 提示框图表大小
.el-message--warning {
  font-size: 14px;
}
.peoples-select {
  min-width: 100px !important;
}
// 软键盘弹出位置
.keyboard-mask {
  position: absolute;
  left: 50%;
  bottom: 30%;
  font-size: 0.14rem;
}
// pdf弹窗
.pdf-block {
  position: fixed;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(30, 30, 30, 0.4);
  .pdf-embed {
    position: relative;
    width: 800px;
    height: 910px;
    margin: 0 auto;
    .close-pdf {
      position: absolute;
      top: -36px;
      right: -40px;
    }
  }
  .pdf-footer {
    margin-top: 10px;
    display: flex;
    justify-content: center;
    align-items: center;
    .el-button:first-child {
      margin-right: 30px;
    }
  }
}
.mach_content {
  height: calc(100% - 0.36rem);
  padding: 0.1rem;
  display: flex;
  justify-content: space-between;
  font-size: 0.16rem;
  .state_stop {
    background-color: red;
  }
  .state_null {
    background-color: #cbaf63;
  }
  .state_beyond {
    background-color: #c47e3e;
  }
  .border_box {
    border-radius: 5px;
    border: 1px solid #b7b7b7;
  }
  .mach_content_left {
    width: 23%;
    min-width: 4.1rem;
    min-height: 7.57rem;
    margin-right: 0.5%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    .top_machine {
      height: 85%;
      background-color: #ffffff;
      padding: 0.3rem 0;
      font-size: 0.16rem;
      .machine_img {
        width: 100%;
        height: 35%;
        min-height: 0.9rem;
        padding: 0 0.35rem;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        overflow: hidden;
        ::v-deep.el-image {
          width: 100%;
          height: 75%;
          display: flex;
          justify-content: center;
          align-items: center;
          font-size: 0.8rem;
          overflow: hidden;
        }
        .machine_progress_box {
          width: 100%;
          height: 10%;
          font-size: 0.18rem;
          display: flex;
          flex-wrap: nowrap;
          align-items: center;
          color: #585858;
          justify-content: space-between;
          .machine_progress {
            width: 70%;
            ::v-deep .el-progress-bar__outer {
              background-color: #929091;
            }
          }
        }
      }
      .machine_state {
        width: 100%;
        height: 60%;
        margin-top: 5%;
        display: flex;
        justify-content: center;
        color: #585858;
        ul {
          width: 100%;
          height: 100%;
          overflow: auto;
          li {
            width: 65%;
            height: 12.5%;
            margin: 0 auto;
            display: flex;
            align-items: center;
            justify-content: space-between;
            .state_label {
              flex: 0 0 35%;
              text-align: center;
              padding: 0.05rem 0.1rem;
              margin-right: 0.45rem;
              border-radius: 2px;
              background-color: #e6ac40;
              color: #ffffff;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
            .state_value {
              flex: 0 0 50%;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
          }
        }
      }
    }
    .bot_people {
      height: 14%;
      background-color: #ffffff;
      font-size: 0.18rem;
      color: #515151;
      .bot_people_ul {
        width: 100%;
        height: 100%;
        overflow: auto;
        // display: flex;
        // flex-direction: column;
        // justify-content: space-evenly;
        .bot_peopleItem {
          width: 100%;
          height: 33%;
          display: flex;
          align-items: center;
          padding: 0 0.3rem;
          > div {
            flex: 0 0 25%;
          }
          // justify-content: space-around;
        }
      }
    }
  }
  .mach_content_right {
    width: 76.5%;
    min-width: 14rem;
    min-height: 7.57rem;
    padding-right: 0.15rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    .mach_task_info {
      height: 16%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      .task_info_left {
        width: 49.5%;
        height: 100%;
        display: flex;
        flex-wrap: nowrap;
        justify-content: space-between;
        .info_left_item {
          width: 28.7%;
          height: 100%;
          display: flex;
          overflow: hidden;
          color: #464847;
          > div {
            display: flex;
            flex-direction: column;
            justify-content: space-around;
            font-size: 0.12rem;
            padding: 0.05rem;
          }
          .info_table_label {
            width: 40%;
            text-align: center;
            font-size: 0.16rem;
            .table_label_item {
              display: flex;
              align-items: center;
              height: 20%;
              justify-content: center;
            }
          }
          .info_table_value {
            width: 60%;
            font-size: 0.14rem;
            .table_value_item {
              padding: 0 0.1rem;
              display: flex;
              align-items: center;
              height: 20%;
              background-color: #ffffff;
              border-bottom: 1px dashed #c6def1;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
          }
        }
        .info_left_code {
          width: 40%;
          padding: 0.1rem;
          background-color: #ffffff;
          display: flex;
          flex-direction: column;
          justify-content: space-between;

          .product_code {
            font-size: 0.16rem;
            color: #696969;
          }
          .product_name {
            font-weight: bold;
            color: #696969;
            padding: 0.05rem 0;
            padding-bottom: 0;
            font-size: 0.16rem;
          }
          .product_craft {
            padding-top: 0;
            font-size: 0.22rem;
            font-weight: bold;
            color: #545454;
          }
        }
      }
      .task_info_right {
        width: 49.5%;
        height: 100%;
        display: flex;
        justify-content: space-between;
        .info_right_item {
          flex: 0 0 31%;
          display: flex;
          flex-direction: column;
          justify-content: space-around;
          height: 100%;
          .right_item_row {
            display: flex;
            flex-wrap: nowrap;
            align-items: center;
            height: 24%;
            .right_item_label {
              width: 47%;
              margin-right: 0.05rem;
              color: #464847;
            }
            .right_item_value {
              background-color: #ffffff;
              width: 52%;
              height: 100%;
              padding: 0.028rem 0.035rem;
              display: flex;
              align-items: center;
              justify-content: space-between;
              color: #646466;
              .item_value_state {
                background-color: #0b9621;
                color: #ffffff;
                border-radius: 2px;
                padding: 0.025rem;
              }
            }
          }
        }
        .time_valuelang {
          flex: 0 0 34%;
          .right_item_row {
            .right_item_label {
              flex: 0 0 28%;
            }
            .right_item_value {
              flex: 0 0 72%;
            }
          }
        }
      }
    }
    .mach_times {
      width: 100%;
      height: 13%;
      overflow-x: auto;
      white-space: nowrap;
      font-size: 0;
      .mach_times_item {
        display: inline-block;
        font-size: 0.16rem;
        width: 15%;
        height: 100%;
        margin-right: 0.05rem;
        border: 1px solid #b7b7b7;
        background-color: #ffffff;
        .times_item_label {
          height: 27%;
          background-color: #9fbce6;
          display: flex;
          align-items: center;
          padding: 0 0.1rem;
          color: #ffffff;
        }
        .times_item_value {
          height: 73%;
          border-radius: 5px;
          padding: 0.05rem;
          .value_unit {
            height: 30%;
            font-size: 0.16rem;
            color: dimgray;
            box-sizing: bord;
            span {
              font-weight: bold;
            }
          }
          .value_input {
            height: 70%;
            ::v-deep .el-input {
              .el-input__inner {
                border: none;
                height: 70%;
                font-size: 0.26rem;
                color: #6a6a6a;
                text-align: right;
                font-weight: bold;
              }
            }
          }
        }
      }
    }
    .mach_data_collection {
      height: 49.5%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      .data_collection_top {
        height: 85%;
        overflow-y: auto;
        .collection_item {
          display: flex;
          height: 13.5%;
          margin-bottom: 0.12rem;
          align-items: center;
          user-select: none;
          .row_left {
            display: flex;
            align-items: center;
            width: 15%;
            margin-right: 0.1rem;
            .row_state {
              font-size: 0.14rem;
              padding: 0.025rem;
              border-radius: 50%;
              color: #ffffff;
              text-align: center;
              margin: 0.12rem 0.2rem 0.12rem;
            }
            .row_tiem {
              display: flex;
              flex-direction: column;
              div {
                margin: 0.02rem 0;
                span {
                  padding: 0 0.1rem;
                }
              }
            }
          }
          .row_rigth {
            width: 85%;
            height: 100%;
            .row_btns {
              display: flex;
              justify-content: space-between;
              height: 100%;
              .btns_left {
                width: 75%;
                display: flex;
                height: 100%;
                .active_color_btn {
                  background-color: #9bb7e7;
                  color: #ffffff;
                }
                div {
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  flex: 0 0 15%;
                  margin-right: 0.15rem;
                  height: 100%;
                  background-color: #f2f2f2;
                  color: #a5a5a7;
                  cursor: pointer;
                  border-radius: 5px;
                }
              }
              .btns_rigth {
                width: 25%;
                height: 100%;
                display: flex;
                align-items: center;
                justify-content: space-between;
                .btns_rigth_select {
                  width: 60%;
                  height: 100%;
                  ::v-deep .el-select {
                    height: 100%;
                    .el-input {
                      height: 100%;
                      .el-input__inner {
                        height: 100%;
                        border: 1px solid #cacaca;
                      }
                    }
                  }
                }
                .btns_rigth__ok {
                  width: 35%;
                  height: 100%;
                  background-color: #e6ac40;
                  color: #ffffff;
                  cursor: pointer;
                  border-radius: 5px;
                  border: 1px solid #cacaca;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                }
              }
            }
          }
        }
      }
      .data_collection_errbtn {
        height: 10%;
        display: flex;
        align-items: center;
        .collection_errbtn_state {
          font-size: 0.14rem;
          width: 0.2rem;
          height: 0.2rem;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          color: #ffffff;
          margin: 0.12rem 0.2rem;
        }
        .collection_errbtn_label {
          margin-right: 0.3rem;
        }
        .collection_errbtn_select {
          min-width: 4.28rem;
          height: 100%;
          ::v-deep .el-select {
            width: 100%;
            height: 100%;
            .el-input {
              height: 100%;
              .el-input__inner {
                height: 100%;
                border: 1px solid #cacaca;
              }
            }
          }
        }
      }
    }
    .mach_operating_button {
      height: 17%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      .operating_button_left {
        width: 45%;
        height: 100%;
        display: flex;
        align-items: center;
        .button_left_item {
          flex: 0 0 33%;
          width: 35%;
          height: 100%;
          margin-right: 0.1rem;
          background-color: #ffffff;
          .left_item_title {
            background-color: #9ebae9;
            color: #ffffff;
            padding: 0.05rem 0.1rem;
            font-size: 0.17rem;
            max-height: 20%;
          }
          .left_item_content {
            height: 80%;
            padding: 0.1rem 0.1rem;
            color: #515151;
            box-sizing: border-box;
            border-radius: 4px;
            .content_top {
              height: 50%;
              display: flex;
              flex-direction: column;
              justify-content: space-evenly;
              div {
                span {
                  font-weight: bold;
                  font-size: 0.18rem;
                }
              }
            }
            .content_top_peoples {
              height: 100%;
              justify-content: flex-start;
              ::v-deep.el-select {
                height: 50%;
                .el-input {
                  height: 100%;
                  .el-input__inner {
                    height: 100%;
                    border: 0;
                  }
                }
              }
            }
            .content_input {
              height: 50%;
              display: flex;
              align-items: center;
              ::v-deep.el-input {
                width: 75%;
                height: 100%;
                .el-input__inner {
                  border: none;
                  text-align: right;
                  font-weight: bold;
                  font-size: 0.24rem;
                  height: 100%;
                  padding: 0;
                }
              }
            }
          }
        }
      }
      .operating_button_right {
        width: 45%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        user-select: none;
        .button_right_item {
          flex: 0 0 31%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: #99b8e6;
          color: #ffffff;
          font-size: 0.3rem;
          border-radius: 5px;
          box-shadow: 2px 2px 3px -1px #000;
          cursor: pointer;
          &:active {
            background-color: #81a3d5;
          }
        }
      }
    }
  }
}
</style>
