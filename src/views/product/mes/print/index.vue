<template>
  <div class="production_container" style="background-color: #fff">
    <header>
      <div
        class="logo_box"
        :style="'background-image:url(' + headerLogo + ');'"
      />
      <div class="option_btn">
        <div class="statis_data">
          <div class="statis_item" @click="supaper">补纸</div>
          <div class="statis_item" @click="supple">补版</div>
          <div
            v-for="(item, index) in headerData"
            :key="index"
            class="statis_item"
            :class="{ error_state: item.state }"
            @click="changeMachineState(item)"
          >
            {{
              item.title === "离岗"
                ? item.state
                  ? "离岗"
                  : "到岗"
                : item.title
            }}
          </div>
          <div
            class="statis_item"
            style="width: 0.8rem"
            v-if="reportWorkState"
            @click="deleteWorkPeoples"
          >
            一键离岗
          </div>
          <div
            class="statis_item"
            style="width: 0.8rem"
            v-if="oneKeyReportState"
            @click="showOneKeyReport = true"
          >
            一键报工
          </div>
        </div>
        <div class="time_box">
          <div
            class="environment"
            v-for="(key, val) in temperatureData"
            :key="val"
          >
            {{ val }}:
            <span> {{ key }}</span>
          </div>
          <div class="date">
            <div class="time">
              {{ time }}
            </div>
            <div class="date_week">
              <div class="week">
                {{ week }}
              </div>
              <div class="rq">
                {{ nowDate }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
    <div class="main_container">
      <div v-loading="listDataLoading" class="left_con">
        <div class="option_head">
          <div class="num_box">
            任务数 :
            <el-tooltip
              class="item"
              :disabled="!tooltipDisabled"
              effect="dark"
              content="任务数"
              placement="top-start"
            >
              <span> {{ total }}</span>
            </el-tooltip>
            /
            <el-tooltip
              class="item"
              :disabled="!tooltipDisabled"
              effect="dark"
              content="总任务数"
              placement="top-start"
            >
              <span> {{ allMachineTasknum }}</span>
            </el-tooltip>
          </div>
          <el-popover
            class="popover"
            v-model="codeTypeSelectVisible"
            placement="bottom"
            trigger="click"
            @show="getCodeType"
          >
            <ul class="add_popper">
              <li
                v-for="(item, index) in codeType"
                :key="index"
                @click="printClick(item)"
              >
                {{ item.name }}
              </li>
            </ul>
            <el-button
              slot="reference"
              size="mini"
              type="info"
              style="margin: 5px"
            >
              工单打印
            </el-button>
          </el-popover>
          <div class="option">
            <div class="search-box">
              <el-input
                v-model="queryParams.blurry"
                placeholder="搜索"
                @change="searchChange($event)"
                @keyup.enter.native="getData(selectedMach.id)"
              >
                <el-button
                  slot="append"
                  size="mini"
                  icon="el-icon-search"
                  @click="getData(selectedMach.id)"
                />
              </el-input>
            </div>
            <el-input
              v-model="selectedMach.deptName"
              readonly
              size="mini"
              placeholder="印刷车间"
              class="option_input ml-15"
            />
            <el-select
              v-model="selectedMach"
              filterable
              size="mini"
              placeholder="印刷设备"
              class="option_input ml-15 select_width"
              value-key="id"
              @change="machChange"
            >
              <el-option
                v-for="item in machineList"
                :key="item.id"
                :label="item.name"
                :value="item"
              />
            </el-select>
            <el-button class="ml-15" type="text" @click="setMachineId">
              <el-tooltip
                class="item"
                :disabled="!tooltipDisabled"
                effect="light"
                content="设置左侧默认机器"
                placement="top-start"
              >
                <i class="el-icon-setting" />
              </el-tooltip>
            </el-button>
          </div>
        </div>
        <ul>
          <li
            v-for="(item, index) in listData"
            :key="index"
            style="cursor: pointer"
          >
            <div
              :class="{ info: true, flex_row: true, check_task: item.isCheck }"
              @click="taskTap(item)"
            >
              <div class="task_state flex_column">
                <el-tooltip
                  class="item"
                  :disabled="item.planEmergState === 'NORMAL'"
                  effect="dark"
                  :content="handleEmergState(item)"
                  placement="top-start"
                >
                  <div
                    :class="{
                      state: true,
                      stop: item.planEmergState === 'STOP',
                      emergy: item.planEmergState === 'URGENT',
                    }"
                  >
                    {{
                      item.planEmergState === "STOP"
                        ? "挂起"
                        : item.planEmergState === "URGENT"
                        ? "加急"
                        : ""
                    }}
                  </div>
                </el-tooltip>
                <el-tooltip
                  class="item"
                  :disabled="!tooltipDisabled"
                  effect="light"
                  content="跳转全景页"
                  placement="top-start"
                >
                  <el-button
                    size="mini"
                    type="info"
                    icon="el-icon-tickets"
                    circle
                    class="qj_btn"
                    @click="toFullView(item.workId)"
                  />
                </el-tooltip>
              </div>
              <div class="task_title flex_column">
                <el-tooltip
                  class="item"
                  :disabled="!tooltipDisabled"
                  effect="light"
                  :content="`工单号：${item.workCode}`"
                  placement="top-start"
                >
                  <div class="title_item text_hidden">{{ item.workCode }}</div>
                </el-tooltip>
                <div class="title_item prod_name_item">
                  {{ item.prodName }}
                </div>
                <el-tooltip
                  :disabled="!tooltipDisabled"
                  class="item"
                  effect="dark"
                  :content="item.title"
                  placement="top"
                >
                  <div class="title_item font_weight text_hidden">
                    {{ item.title }}
                  </div>
                </el-tooltip>
              </div>
              <div class="task_desc flex_column">
                <div class="upper mat_item">
                  <el-tooltip
                    :disabled="
                      !tooltipDisabled ||
                      (item.materials && item.materials.length > 0)
                        ? false
                        : true
                    "
                    class="item"
                    effect="light"
                    :content="
                      item.materials && item.materials.length > 0
                        ? item.materials[0].materialName
                        : ''
                    "
                    placement="top-start"
                  >
                    <div>
                      用料：{{
                        item.materials && item.materials.length > 0
                          ? item.materials[0].materialName
                          : ""
                      }}
                    </div>
                  </el-tooltip>

                  <div
                    class="mat_state"
                    :style="{
                      background: item.materialState === 0 ? 'gray' : 'green',
                    }"
                  >
                    {{ item.materialState === 0 ? "未" : "到" }}
                  </div>
                </div>
                <div class="down mat_item">
                  <div
                    style="display: flex; align-items: flex-start; height: 100%"
                  >
                    说明:
                    <el-tooltip
                      class="item"
                      effect="dark"
                      :content="item.printRemark"
                      placement="top-start"
                    >
                      <div
                        style="
                          width: 40%;
                          height: 100%;
                          word-break: break-all;
                          overflow: hidden;
                        "
                      >
                        {{ item.printRemark || "" }}
                      </div>
                    </el-tooltip>
                  </div>
                  <el-tooltip
                    :disabled="!tooltipDisabled"
                    class="item"
                    effect="light"
                    content="查看刀模"
                    placement="top-start"
                  >
                    <div
                      class="open-pdf"
                      style="right: 0.66rem"
                      @click="showFileDialog(item, '刀模')"
                    >
                      刀模
                    </div>
                  </el-tooltip>
                  <el-tooltip
                    :disabled="!tooltipDisabled"
                    class="item"
                    effect="light"
                    content="查看烫金"
                    placement="top-start"
                  >
                    <div
                      class="open-pdf"
                      style="right: 0.66rem; top: 0.25rem"
                      @click="showFileDialog(item, '烫金')"
                    >
                      烫金
                    </div>
                  </el-tooltip>
                  <el-tooltip
                    :disabled="!tooltipDisabled"
                    class="item"
                    effect="light"
                    content="查看版辊"
                    placement="top-start"
                  >
                    <div
                      class="open-pdf"
                      style="right: 0.3rem; margin-right: 5px"
                      @click="showFileDialog(item, '版辊')"
                    >
                      版辊
                    </div>
                  </el-tooltip>
                  <el-tooltip
                    :disabled="!tooltipDisabled"
                    class="item"
                    effect="light"
                    content="查看sop"
                    placement="top-start"
                  >
                    <div
                      class="open-pdf"
                      style="right: 0.3rem; top: 0.25rem; margin-right: 5px"
                      @click="showSop(item)"
                    >
                      SOP
                    </div>
                  </el-tooltip>
                  <el-tooltip
                    :disabled="!tooltipDisabled"
                    class="item"
                    effect="light"
                    content="查看pdf"
                    placement="top-start"
                  >
                    <div class="open-pdf" @click="showPDF(item, 'PDF')">
                      PDF
                    </div>
                  </el-tooltip>
                  <el-tooltip
                    :disabled="!tooltipDisabled"
                    class="item"
                    effect="light"
                    content="查看pdf"
                    placement="top-start"
                  >
                    <div class="open-ppf" @click="showPDF(item, 'PPF')">
                      PPF
                    </div>
                  </el-tooltip>
                </div>
              </div>
              <div class="task_size flex_column">
                <el-tooltip
                  :disabled="!tooltipDisabled"
                  class="item"
                  effect="light"
                  content="订单号"
                  placement="top-start"
                >
                  <div class="size">{{ item.orderCode }}</div>
                </el-tooltip>
                <el-tooltip
                  class="item"
                  effect="light"
                  :disabled="!tooltipDisabled"
                  content="任务数量"
                  placement="top-start"
                >
                  <div class="num">{{ item.number }}</div>
                </el-tooltip>
                <el-tooltip
                  class="item"
                  :disabled="!tooltipDisabled"
                  effect="light"
                  content="成品尺寸"
                  placement="top-start"
                >
                  <div class="size">{{ item.prodSpec }}</div>
                </el-tooltip>
              </div>
              <div class="task_mat flex_row">
                <div
                  v-for="(ele, idx) in item.printProcessList"
                  :key="idx"
                  :class="{
                    finish: ele.finished,
                    box: true,
                    unfinish: !ele.finished,
                  }"
                >
                  <el-tooltip
                    :disabled="!tooltipDisabled"
                    class="item"
                    effect="light"
                    content="完成数/任务数"
                    placement="top-start"
                  >
                    <div class="inside_box">
                      {{ ele.finishNumber }}/{{ ele.number }}
                    </div>
                  </el-tooltip>
                  {{ ele.processName }}
                </div>
              </div>
              <div class="task_time flex_column">
                <el-tooltip
                  effect="light"
                  :disabled="!tooltipDisabled"
                  content="开始时间"
                  placement="top-start"
                >
                  <div class="time">始:{{ item.start | timerFilter }}</div>
                </el-tooltip>
                <el-tooltip
                  effect="light"
                  :disabled="!tooltipDisabled"
                  content="完成时间"
                  placement="top-start"
                >
                  <div class="time">完:{{ item.end | timerFilter }}</div>
                </el-tooltip>
                <!-- <el-tooltip
                  :disabled="!tooltipDisabled"
                  effect="light"
                  content="限制时间"
                  placement="top-start"
                >
                  <div class=" time">限:{{ item.limit }}</div>
                </el-tooltip> -->
              </div>
              <div class="opt_btn">
                <button
                  v-if="!selectedMach.finishLimit || item.machFirst"
                  v-permission="['admin', 'planprint:begin']"
                  style="cursor: pointer"
                  @click="getWork(item)"
                >
                  {{
                    item.state ? (item.state === 1 ? "开工" : "生产") : "准备"
                  }}
                </button>
              </div>
            </div>
            <div class="progress">
              <el-progress
                :color="item.progressColor"
                :show-text="false"
                :stroke-width="10"
                :percentage="item.progress"
              />
            </div>
          </li>
        </ul>
        <el-pagination
          :current-page.sync="queryParams.current"
          :page-size.sync="queryParams.size"
          layout="total,prev, pager, next, jumper,sizes"
          :page-sizes="[10, 15, 20, 30]"
          :total="total"
          @current-change="pageChange"
          @size-change="handleSizeChange"
        />
      </div>
      <div class="right_con">
        <div class="head">
          <span>生产人员与设备</span>
          <transition name="fade">
            <el-date-picker
              v-show="blockShow"
              id="pick_date"
              v-model="nowDate"
              type="date"
              placeholder="选择日期"
              format="yyyy 年 MM 月 dd 日"
              value-format="yyyy-MM-dd"
              :clearable="false"
              @change="odChange"
            />
          </transition>
          <div class="mr-15">
            <!-- <button style="cursor: pointer" class="right_head_btn" @click="printQrcode">
              二维码打印
            </button> -->
            <button
              style="cursor: pointer"
              class="right_head_btn"
              @click="blockChange"
            >
              {{ oeeBtn }}
            </button>
            <button
              v-permission="['admin', 'planprint:history']"
              class="right_head_btn"
              style="cursor: pointer"
              @click="workRecord"
            >
              报工记录
            </button>
          </div>
        </div>
        <!-- oee显示面板 -->
        <oeeBlock v-show="blockShow" ref="oeeBlock" />
        <div v-show="!blockShow" class="mach_con">
          <!-- 第一行 -->
          <div class="mach_item flex_row">
            <div class="item_title item flex_column">
              <div>
                <div class="code">{{ task.workCode }}</div>
                <div class="name">{{ task.customerName }}</div>
                <div class="name">{{ task.prodName }}</div>
              </div>
              <el-tooltip effect="dark" :content="task.title" placement="top">
                <div class="part_name">
                  {{ task.title || "------" }}
                </div>
              </el-tooltip>
            </div>
            <div class="mach_mat item flex_row">
              <div class="left">
                <div class="mat_title">纸张名称</div>
                <div class="mat_title">小料尺寸</div>
                <div class="mat_title">
                  {{ task.businessType == "GRAVURE" ? "成活尺寸" : "" }}
                </div>
                <div class="mat_title" />
                <div
                  v-show="
                    task.materialState === 1 || task.materialState === '1'
                  "
                  class="mat_title"
                >
                  自动计数
                </div>
              </div>
              <div id="none_bg_bor_sel" class="right">
                <!-- 纸张名称 -->
                <div class="input_item">
                  <el-input v-model="task.paper" readonly size="mini" />
                </div>
                <!-- 小料尺寸 -->
                <div class="input_item">
                  <el-input v-model="task.materialSpec" readonly size="mini" />
                </div>
                <div class="input_item">
                  <el-input
                    v-if="task.businessType == 'GRAVURE'"
                    v-model="task.moldingSize"
                    readonly
                    size="mini"
                  />
                  <el-input v-else v-model="value" readonly size="mini" />
                </div>
                <div class="input_item">
                  <el-input v-model="value" readonly size="mini" />
                </div>
                <div class="input_item">
                  <el-input
                    v-show="
                      task.materialState === 1 || task.materialState === '1'
                    "
                    v-model="task.arriveNumber"
                    readonly
                    size="mini"
                  />
                </div>
              </div>
            </div>
            <div class="mach_mat item flex_row">
              <div class="left">
                <div class="mat_title">印色信息</div>
                <div class="mat_title">成品名称</div>
                <div class="mat_title">成品尺寸</div>
                <div class="mat_title">模号</div>
                <div class="mat_title">版号</div>
              </div>
              <div id="none_bg_bor_sel" class="right">
                <div class="input_item">
                  <el-input v-model="task.colorStr" readonly size="mini" />
                </div>
                <div class="input_item">
                  <el-input v-model="task.prodName" readonly size="mini" />
                </div>
                <div class="input_item">
                  <el-input v-model="task.prodSpec" readonly size="mini" />
                </div>
                <div class="input_item">
                  <el-input v-model="task.dieCodes" readonly size="mini" />
                </div>
                <div class="input_item">
                  <el-input v-model="task.archiveCode" readonly size="mini" />
                </div>
              </div>
            </div>
            <div class="mach_plan_time flex_column">
              <div class="time_itme flex_row">
                <span>计划开始</span>
                <div class="time_input">
                  {{ task.start }}
                </div>
              </div>
              <div class="time_itme flex_row">
                <span>计划完成</span>
                <div class="time_input">
                  {{ task.end }}
                </div>
              </div>
              <div class="time_itme flex_row">
                <span>实际开始</span>
                <div class="time_input">
                  {{ task.beginModified }}
                </div>
              </div>
              <div class="time_itme flex_row">
                <span>生产耗时</span>
                <div class="time_input">
                  {{ task.parentUsedTime }}/{{ task.usedTimeTotal }}
                </div>
              </div>
            </div>
          </div>
          <!-- 第二行 -->
          <div class="mach_item flex_row">
            <div class="mach_desc item flex_column">
              <div class="desc_label">生产说明:</div>
              <div class="desc_con">
                {{ task.printRemark || "-" }}
              </div>
            </div>
            <div class="mach_los item flex_column taskloss-block">
              <span class="tit">折损</span>
              <div class="num_box">
                <div class="num">
                  <span class="label">计划:</span
                  ><span class="val">{{ task.planLossNumber }}</span>
                </div>
                <div class="num">
                  <span class="label">累计:</span
                  ><span class="val">{{ task.lossTotal }}</span>
                </div>
                <div class="num num-input">
                  <el-input
                    ref="taskLoss"
                    v-model="task.loss"
                    size="mini"
                    type="number"
                    @input="check_price('loss', task.loss)"
                    @change="lossChange"
                  />
                </div>
              </div>
            </div>
            <div class="mach_los item flex_column taskfinish-block">
              <span class="tit">完成</span>
              <div class="num_box">
                <div class="num">
                  <span class="label">计划:</span
                  ><span class="val">{{ task.planFinishNumber }}</span>
                </div>
                <div class="num">
                  <span class="label">累计:</span
                  ><span class="val">{{ task.finishTotal }}</span>
                </div>
                <div class="num num-input">
                  <el-input
                    ref="taskFinish"
                    v-model="task.finish"
                    size="mini"
                    type="number"
                    @input="check_price('finish', task.finish)"
                  />
                </div>
              </div>
            </div>
            <div
              id="none_bg_bor_sel"
              class="mach_los mach_optioner item flex_column taskpeople-block"
            >
              <span class="tit">操作人</span>
              <div class="num_box task-peoples">
                <el-select
                  ref="taskPeoples"
                  v-model="task.peoples"
                  size="mini"
                  filterable
                  popper-class="peoples-select"
                  multiple
                  value-key="id"
                  placeholder="请选择操作人"
                >
                  <div class="selectTitle" v-if="task.salaryType == 1">
                    <span>姓名</span>
                    <span>工资系数</span>
                  </div>
                  <el-option
                    v-for="item in opters"
                    :key="item.id"
                    :label="item.username"
                    :value="item"
                  >
                    <span style="width: 80px; display: inline-block">{{
                      item.username
                    }}</span>
                    <el-input
                      v-if="task.salaryType == 1"
                      v-model="item.wageCoefficient"
                      oninput='value = (value.match(/^[0-9]+(\.[0-9]{0,3})?/g) ?? [""])[0]'
                      style="width: 100px"
                      placeholder="请输入工资系数"
                      class="selectInput"
                      @click.native.stop
                    />
                  </el-option>
                </el-select>
                <el-select
                  v-model="task.processGrade"
                  style="margin: 3px 0"
                  size="mini"
                  popper-class="peoples-select"
                  placeholder="请选择工艺等级"
                  clearable
                  @visible-change="getProcess(task.processId)"
                >
                  <el-option
                    v-for="(item, index) in processDetails.grade"
                    :key="index"
                    :label="item"
                    :value="item"
                  />
                </el-select>
              </div>
            </div>
          </div>
          <!-- 第三行 -->
          <div class="mach_item flex_row">
            <div class="mach_master">
              <div
                v-for="item in machFinish.wagesItems"
                :key="item.id"
                class="master flex_row"
              >
                <div class="mas_item">
                  {{ item.peopleName }}
                </div>
                <div class="mas_item">日:{{ item.dayWages }}</div>
                <div class="mas_item">周:{{ item.weekWages }}</div>
                <div class="mas_item">月:{{ item.monthWages }}</div>
              </div>
            </div>
            <div class="mach_option">
              <div class="option_btn">
                <button
                  v-permission="['admin', 'planprint:other']"
                  style="cursor: pointer"
                  @click="showOtherWorkload"
                >
                  其他工作量
                </button>
                <button
                  v-permission="['admin', 'planprint:cancelFinish']"
                  style="cursor: pointer"
                  @click="cancelStart"
                >
                  {{ task.state === 2 ? "取消开工" : "取消准备" }}
                </button>
                <el-button
                  v-permission="['admin', 'planprint:end']"
                  @click="finishWork"
                  >报工</el-button
                >
              </div>
            </div>
          </div>
          <!-- 图片 -->
          <div class="mach_pic_con">
            <div class="upper flex_row">
              <div class="side_val1 side_val" style="margin-left: 0.1rem">
                <div
                  v-for="(item, index) in facilityData.stateArr"
                  :key="index"
                  class="side_item"
                  :style="
                    facilityData.stateArr.length > 6
                      ? 'width:49%'
                      : 'width:100%'
                  "
                  :title="item.label + ':' + (item.value || '')"
                >
                  {{ item.label }}: &nbsp;<span
                    style="color: #315289; font-weight: 600"
                    >{{ item.value }}</span
                  >
                </div>
              </div>
              <div class="pic_box flex_column" style="margin: 0 0.1rem">
                <el-image
                  :src="facilityData.image"
                  style="
                    width: 100%;
                    height: 2rem;
                    line-height: 2rem;
                    text-align: center;
                  "
                  fit="contain"
                >
                  <div slot="error" class="image-slot">
                    <i style="color: #918080" class="el-icon-picture-outline" />
                  </div>
                </el-image>
              </div>
              <div class="side_val flex_column">
                <div class="side_item">
                  设备状态:&nbsp;<span style="color: #ffffff">{{
                    facilityData["设备状态"]
                  }}</span>
                </div>
                <div class="side_item">
                  生产速度:&nbsp;<span style="color: #ffffff">{{
                    facilityData["生产速度"]
                  }}</span>
                </div>
                <div class="side_item" style="width: 100%">
                  生产数量:&nbsp;<label
                    v-for="(e, idx) in machineYieldNum"
                    :key="idx"
                    class="mach_num"
                    >{{ e }}</label
                  >
                </div>
              </div>
            </div>
            <div id="none_bg_bor_textarea" class="down">
              <div class="con_input flex_row">
                <span class="upkeep"> 保养内容: </span>
                <el-input
                  v-model="selectedMach.upkeepValue"
                  size="mini"
                  placeholder=""
                  type="textarea"
                  resize="none"
                />
                <div class="next_by flex_column">
                  <div class="by_lb">下次保养时间</div>
                  <div class="by_date">
                    {{ facilityData.nextUpkeepBegin }}
                  </div>
                </div>
              </div>
              <div class="msg flex_row">
                <div class="con_input flex_row" style="width: 40%">
                  <span> 故障分析: </span>
                  <el-input
                    v-model="facilityData.fault"
                    size="mini"
                    placeholder=""
                    type="textarea"
                    resize="none"
                  />
                </div>
                <div class="con_input flex_row" style="width: 58%">
                  <span> 消息: </span>
                  <el-input
                    v-model="value"
                    size="mini"
                    placeholder=""
                    type="textarea"
                    resize="none"
                  />
                  <div class="msg_btn">
                    <button style="cursor: pointer">发送</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <footer class="flex_column">
      <div class="bottom_text">
        苏州久软信息科技有限公司<span></span>
      </div>
    </footer>

    <eform
      ref="workFrom"
      :machine-id="selectedMach.id"
      @refresh="getData(selectedMach.id)"
    />
    <!-- pdf弹窗 -->
    <div v-if="pdf.show" class="pdf-block">
      <div class="pdf-embed">
        <div class="close-pdf" @click="closePDF">
          <el-button icon="el-icon-close" circle />
        </div>
        <embed v-if="pdf.show" :src="pdf.current" width="800" height="100%" />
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
    <!-- 查看版昆 -->
    <fileDialog ref="fileDialog" />
    <!-- sop -->
    <sopDialog ref="sopDialog" :read-only="true" />
    <reportPeopleDialog ref="reportPeopleDialog" />
    <template v-if="showOneKeyReport">
      <oneKeyReport
        :showOneKeyReport.sync="showOneKeyReport"
        :machId="activeMachFin"
        @getData="getData"
        workGroup="PRINT"
        :machineList="machineList"
      />
    </template>
    <receiptDialog ref="receiptDialog" />
  </div>
</template>

<script>
import otherworkloadForm from "@/views/product/otherWorkload/module/AddEditReview";
import receiptDialog from "../components/receiptDialog";
import appearPartApi from "@/api/production/appearPart";
import oneKeyReport from "../components/oneKeyReport";
import { padLeft, openWindowsLink } from "@/utils";
import reportPeopleDialog from "../components/reportPeopleDialog";
import { Notification } from "element-ui";
import axios from "axios";
import fileDialog from "../components/fileDialog.vue";
// sop
import { previewForm } from "@/api/common";
import sopDialog from "../components/sopDialog";
import { EnumToArray } from "@/utils/common-function";
import crudWork from "@/api/production/work";
import { queryUnionPrsc } from "@/api/base/dict";
import { queryWorkMate } from "@/api/enum";
import workOption from "@/api/production/workSheet";
import request from "@/utils/request";
import qs from "qs";
import { mapState } from "vuex";
import eform from "./module/form";
import mesMethods from "@/api/production/mes-print";
import { defaultWindowSize, iframeLocation } from '@/utils/index.js'
import {
  saveMachPlans,
  getWork,
  getReportWorkState,
  getWorkPeoples,
  deleteWorkPeoples, 
  getOneKeyRecord,
} from "@/api/production/plan";
import Logo from "@/assets/images/mes/printLogo.png";
import { formatDate } from "@/utils";
import crudMachine from "@/api/base/machine";
import { queryMachineState } from "@/api/enum";
import { parseTime } from "@/utils/index";
import supple from "@/components/suppleDialog";
import oeeBlock from "../../mes/components/oeeChartBlock";
import supper from "@/components/supperDialog";
(function (win) {
  var tid;
  function refreshRem() {
    const designSize = 1920; // 设计图尺寸
    const html = document.documentElement;
    const wW = html.clientWidth; // 窗口宽度
    const rem = (wW * 100) / designSize;
    document.documentElement.style.fontSize = rem + "px";
  }
  win.addEventListener(
    "resize",
    function () {
      clearTimeout(tid);
      if (document.documentElement.clientWidth < 1380) {
        return false;
      } else {
        tid = setTimeout(refreshRem, 300);
      }
    },
    false
  );
  win.addEventListener(
    "pageshow",
    function (e) {
      if (e.persisted) {
        // 浏览器后退的时候重新计算
        clearTimeout(tid);
        tid = setTimeout(refreshRem, 300);
      }
    },
    false
  );
  refreshRem();
})(window);

export default {
  name: "PrintMes",
  components: {
    supple,
    supper,
    eform,
    otherworkloadForm,
    oeeBlock,
    sopDialog,
    fileDialog,
    reportPeopleDialog,
    oneKeyReport,
    receiptDialog,
  },
  filters: {
    timerFilter(val) {
      let str = val.substring(5, 16).split("");
      str[2] = "/";
      str = str.join("");
      return str;
    },
  },
  data() {
    return {
      blockShow: false,
      oeeBtn: "OEE",
      machineYieldNum: [0, 0, 0, 0, 0, 0, 0],
      opters: [],
      task: {},
      taskCopy: {
        afterRemark: "",
        businessType: "",
        beginModified: null,
        colorStr: "",
        colors: null,
        customerName: "",
        deputyPeoples: null,
        dieId: null,
        end: "",
        finish: null,
        finishTotal: null,
        formRemark: null,
        loss: null,
        lossTotal: null,
        machId: "",
        materialSpec: "",
        paper: "",
        parentUsedTime: null,
        partId: "",
        partName: "",
        peoples: [],
        planPrintId: "",
        planFinishNumber: null,
        planLossNumber: null,
        processDesc: "",
        processId: "",
        processName: "",
        prodId: "",
        prodName: "",
        prodSpec: "",
        setNo: null,
        start: "",
        state: null,
        title: "",
        usedTime: null,
        usedTimeTotal: null,
        workAfterId: "",
        workCode: "",
        workFormId: null,
        workId: "",
      },
      selectedMach: {
        id: "",
      },
      listData: [],
      machineList: [],
      // 定时器
      timer: null,
      queryParams: {
        size: 10,
        current: 1,
        isPress: false,
      },
      // 数据总条数
      total: null,
      // 所有印刷设备任务总条数
      allMachineTasknum: "",
      headerLogo: Logo,
      // 顶部按钮
      headerData: [],
      toggleStatus: true,
      options: [],
      value: "",
      radio: "",
      time: null,
      week: null,
      nowDate: formatDate(new Date()),
      currentTask: null,
      // 显隐折损输入框
      showTaskLoss: false,
      // 显隐完成输入框
      showTaskFinish: false,
      // pdf
      pdf: {
        show: false,
        current: 0,
        files: [],
        count: 0,
      },
      listDataLoading: false, // 左边列表转圈圈
      getWorkLoading: false, // 开工限制按钮 避免快速点击开工按钮数据切换过快vue监控失常导致dom显示混乱
      machFinish: {},
      // 选中的机台
      activeMachFin: "",
      // 右下角数据
      facilityData: { image: "", stateArr: [] },
      // 右下角数据定时器
      facilityDataTimer: null,
      // 模块接口
      ModelApi: [],
      tooltipDisabled: false,
      temperatureData: null,
      //是否开启到岗报工
      reportWorkState: false,
      //是否开启一键报工
      oneKeyReportState: false,
      showOneKeyReport: false,

      codeTypeSelectVisible: false,
      // 编码类型-打印用
      codeType: [],
      printRule: [],
      // 联机工艺
      unionPrs: [],
      // 物料项目类型
      matType: [],
      // 拼版策略
      pasteupType: [],
      // 工艺详情
      processDetails: {
        grade: [],
      },
    };
  },
  watch: {
    blockShow: {
      handler(val) {
        this.blockShow ? (this.oeeBtn = "返回") : (this.oeeBtn = "OEE");
      },
    },
    selectedMach: {
      handler(newval) {
        if (newval.id && this.blockShow) {
          this.$refs.oeeBlock.showPage(newval.id, this.nowDate);
        }
      },
      deep: true,
    },
    "task.peoples": {
      handler(val) {
        this.$nextTick(() => {
          const dom = document
            .getElementsByClassName("task-peoples")[0]
            .getElementsByClassName("el-select")[0];
          const height1 =
            dom.getElementsByClassName("el-select__tags")[0].offsetHeight;
          dom
            .getElementsByClassName("el-input")[0]
            .getElementsByClassName("el-input__inner").offsetHeight =
            height1 + 6 + "px";
        });
      },
    },
    showOneKeyReport(value) {
      if (!value) {
        this.getData(this.selectedMach.id);
      }
    },
  },
  created() {
    this.getPrintRule();
    this.queryPasteupType();
    this.getUnionPrs();
    this.queryWorkMate();
    this.getCodeType();
    getReportWorkState().then((res) => {
      this.reportWorkState = Boolean(res.data.content);
    });
    getOneKeyRecord().then((res) => {
      this.oneKeyReportState = Boolean(res.data.content);
    });
    this.tooltipDisabled = true;
    var _this = this;
    this.timer = setInterval(() => {
      _this.time = parseTime(new Date(), "{h}:{i}");
    }, 1000);
    this.week = "星期" + "日一二三四五六".charAt(new Date().getDay());
    this.getModelApi();
    this.getPrintMachine();
    this.queryMachineTasknum();

    this.getEnvironmentInfo();
    // this.facilityDataTimer = setInterval(() => {
    //   this.getKanChine();
    //   this.getEnvironmentInfo();
    // }, 3000);
  },
  beforeDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
    }
    if (this.facilityDataTimer) {
      clearInterval(this.facilityDataTimer);
    }
  },
  methods: {
    handleClose() {
      this.supperDialogVisible.supper = false;
      this.supperDialogVisible.supple = false;
    },
    // 获取编码
    getCodeType() {
      crudWork.queryPeintModel("PRODUCTION").then((res) => {
        if (res.success) {
          this.codeType = res.data.content;
        }
      });
    },
    arrayToNull(arr) {
      arr.forEach((item) => {
        for (let key in item) {
          if (Object.prototype.toString.call(item[key]) === "[object Array]") {
            item[key] = "";
          }
        }
      });
    },
    // 点击打印
    async printClick(printValue) {
      if (this.currentTask == null) {
        this.$message.warning("请选择任务");
        return;
      }
      const printTemplate = {
        main: [],
        prepress: [],
        cut: [],
        print: [],
        after: [],
        corrugationDetails: [],
        formings: [],
        processFlow: [],
        materials: [],
      };
      let transferRes = {};
      const workForm = await crudWork.queryById(this.currentTask.workId);
      if (workForm.success) {
        const form = workForm.data.content;
        form.parts.forEach((partsItem) => {
          // 解决打印多个部件，联机工艺不显示
          partsItem.printDtos.forEach((printItem) => {
            // this.spellNumberChange(printItem)
            const upObjs = [];
            printItem.unionProcess.forEach((ele) => {
              const obj = this.unionPrs.find((ins) => ins.id === ele);
              upObjs.push(obj);
            });
            this.$set(printItem, "upObjs", upObjs);
          });
          // 解决打印多个部件，烫金工艺不显示
          if (partsItem.goldCodes) {
            const list = partsItem.goldCodes
              .map((item) => item.code)
              .join("  ,  ");
            this.$set(partsItem, "goldCodesList", list);
          }
          // 解决 保存 审核后 下机小料贴数 与打印出来的下机小料贴数 不一致
          if (partsItem.prepressDtos.length > 0) {
            partsItem.pasteupType === "DOUBLE"
              ? this.$set(
                  partsItem,
                  "postNum",
                  Math.ceil(partsItem.prepressDtos[0].setNumber / 2)
                )
              : this.$set(
                  partsItem,
                  "postNum",
                  Math.ceil(partsItem.prepressDtos[0].setNumber)
                );
          }
        });
        const printDataObj = JSON.parse(JSON.stringify(form));
        delete printDataObj.workMaterialDtoMap;
        form.formings.number ? form.formings.number : 0;
        printTemplate.formings = JSON.parse(JSON.stringify(form.formings)); // 成型
        if (printTemplate.formings.length == 0) {
          printTemplate.formings[0] = {};
          printTemplate.formings[0].index = "";
          printTemplate.formings[0].processName = "";
          printTemplate.formings[0].number = "";
          printTemplate.formings[0].loss = "";
          printTemplate.formings[0].remark = "";
          printTemplate.formings[0].out = "";
          printTemplate.formings[0].qc = "";
        } else {
          printTemplate.formings.forEach((res, index) => {
            res.index = index + 1;
            res.out = res.out ? "√" : "";
            res.qc = res.qc ? "√" : "";
          });
        }
        // 工序
        form.processFlow.map((item) => {
          printTemplate.processFlow.push({
            processFlow: item,
          });
        });
        printTemplate.processFlow.push({
          processFlow: form.formProcessFlow,
        });
        form.materials.map((item) => {
          delete item.partObj;
        });
        // 用料项目，英文替换成中文
        form.materials.forEach((item) => {
          this.matType.forEach((mat) => {
            if (item.workMaterial == mat.value) {
              item.workMaterialName = mat.label;
            }
          });
        });
        printTemplate.materials = JSON.parse(JSON.stringify(form.materials)); // 物料
        let prepressDtosRemark = ""; // 印前备注
        let cuttingRemarkRemark = ""; // 裁切备注
        let printDtosRemark = ""; // 印刷备注
        let afterDtosRemark = ""; // 印后备注
        let _parts = printDataObj.parts || [];
        for (const i in _parts) {
          const item = _parts[i] || "";
          // 印前
          item.prepressDtos.map((it) => {
            it.printPlateSpec =
              item.printDtos.length > 0 ? item.printDtos[0].printPlateSpec : "";
            it.partName = item.name || "";
            it.plateDesc = item.plateDesc || "";
            it.archiveCode = item.archiveCode || "";
            if (item.prepressRemark && item.name) {
              console.log(item.name + ":" + item.prepressRemark + "  ");
              prepressDtosRemark +=
                item.name + ":" + item.prepressRemark + "  ";
            }
            it.remark = prepressDtosRemark || "";
            this.pasteupType.forEach((res) => {
              if (item.pasteupType === res.value) {
                it.pasteupType = res.label || "";
              }
            });
            it.printzNumber = _parts[i].printzNumber || 0;
            printTemplate.prepress.push(it);
          });
          // 裁切
          if (item.cuttingRemark && item.name) {
            cuttingRemarkRemark += item.name + ":" + item.cuttingRemark + " ";
          }
          printTemplate.cut.push({
            name: item.name || "",
            paper: item.paper || "",
            materialSpec: item.materialSpec || "",
            materialNumber: item.materialNumber || 0,
            openNumber: item.openNumber || 0,
            materialLength: item.materialLength || 0,
            materialWidth: item.materialWidth || 0,
            print_number: item.print_number || 0,
            remark: cuttingRemarkRemark || "",
            printNumber: item.printNumber || 0,
            paperWeight: item.paperWeight || 0,
            lostNumber: item.lostNumber || null,
            printzNumber: _parts[i].printzNumber || 0,
          });
          // 印刷
          if (item.printDtos.length > 0) {
            item.printDtos.map((it) => {
              this.pasteupType.forEach((res) => {
                if (item.pasteupType === res.value) {
                  it.pasteupType = res.label || "";
                }
              });
              delete it.machineObj;
              delete it.unionProcess;
              delete it.currentMachines;
              if (item.printRemark && item.name) {
                printDtosRemark += item.name + ":" + item.printRemark + " ";
              }
              it.partName = item.name || "";
              it.remark = printDtosRemark || "";
              let upObjsName;
              if (it.upObjs) {
                upObjsName = it.upObjs.map((item) => {
                  return item ? item.name : "";
                });
              }
              it.pullGauge = it.pullGauge.toString();
              it.onlineProcess = upObjsName ? upObjsName.toString() : "";
              it.out = it.out ? "√" : "";
              it.backScNum = [...it.backC].length || 0;
              it.backCNum = [...it.backSc].length || 0;
              it.frontScNum = [...it.frontC].length || 0;
              it.frontCNum = [...it.frontSc].length || 0;

              it.backC = it.backC.join(""); // JSON.stringify([...it.backC]) || ''
              it.backSc = it.backSc.join(""); // JSON.stringify([...it.backSc]) || ''
              it.frontC = it.frontC.join(""); // JSON.stringify([...it.frontC]) || ''
              it.frontSc = it.frontSc.join(""); // JSON.stringify([...it.frontSc]) || ''

              it.materialName = form.materials
                .filter((f) => f.partId == _parts[i].id)
                .map((m) => m.materialName)
                .toString();
              console.log(form.materials, " form.materials");

              it.openNumber = _parts[i].openNumber;
              it.materialLength = _parts[i].materialLength;
              it.materialWidth = _parts[i].materialWidth;
              it.printzNumber = _parts[i].printzNumber || 0;
              it.postNum = _parts[i].postNum || 1;
              printTemplate.print.push(it);
            });
          } else {
            const it = {};
            it.out = "";
            it.pasteupType = "";
            it.pullGauge = "";
            it.partName = "";
            it.pullGauge = "";
            it.onlineProcess = "";
            it.backScNum = 0;
            it.backCNum = 0;
            it.frontScNum = 0;
            it.frontCNum = 0;
            it.postNum = 1;
            it.backC = "";
            it.backSc = "";
            it.frontC = "";
            it.frontSc = "";
            it.machineName = "";
            it.postprintLoss = 0;
            it.printLoss = 0;
            it.machFinishNumber = 0;
            it.remark = "";
            it.openNumber = "";
            it.materialLength = "";
            it.materialWidth = "";
            it.printzNumber = 0;
            it.materialName = "";
            printTemplate.print.push(it);
          }

          if (item.afterRemark && item.name) {
            console.log(item.name + ":" + item.afterRemark + "  ");
            afterDtosRemark += item.name + ":" + item.afterRemark + "  ";
          }
          // 印后
          if (item.afterDtos.length == 0) {
            const it = {};
            it.partName = item.name || "";
            it.goldCodesList = item.goldCodesList || "";
            it.dieCode = item.dieCode || "";
            it.processName = item.processName || "";
            it.loss = item.loss || 0;
            it.size = item.size || "";
            it.number = item.number || 0;
            it.remark = afterDtosRemark || "";
            it.afterRemark = afterDtosRemark || "";
            item.postNum = item.postNum || 0;
            item.times = item.times || 0;
            it.dieIsOld = "";
            it.goldIsOld = "";
            it.out = "";
            it.qc = "";
            it.printzNumber = 0;
            printTemplate.after.push(it);
          } else {
            item.afterDtos.map((it) => {
              it.printzNumber = _parts[i].printzNumber || 0;
              it.dieIsOld = item.dieIsOld ? "旧刀模" : "新刀模";
              it.goldIsOld = item.goldIsOld ? "旧烫金版" : "新烫金版";
              it.times = item.times || 0;
              it.partName = item.name || "";
              it.goldCodesList = item.goldCodesList || "";
              it.dieCode = item.dieCode || "";
              it.afterRemark = afterDtosRemark || "";
              it.postNum = item.postNum || 0;
              it.out = it.out ? "√" : "";
              it.qc = it.qc ? "√" : "";
              printTemplate.after.push(it);
            });
          }
          // 瓦楞
          if (item.corrugationDetails.length == 0) {
            const it = {};
            it.sort = item.sort || "";
            it.usedKg = item.usedKg || 0;
            it.type = item.type || "";
            it.corrugationNumber = item.corrugationNumber || 0;
            it.materialName = item.materialName || "";
            it.recipe = item.recipe || "";
            it.shrinkageThan = item.shrinkageThan || "";
            it.size = item.size || "";
            it.kg = item.kg || 0;

            it.printzNumber = 0;
            printTemplate.corrugationDetails.push(it);
          } else {
            const wlcorrugationNumber = item.corrugationNumber;
            item.corrugationDetails.map((it) => {
              const itt = JSON.parse(JSON.stringify(it));
              itt.printzNumber = _parts[i].printzNumber || 0;
              itt.kg = it.usedKg || 0;
              itt.corrugationNumber = wlcorrugationNumber || 0;
              printTemplate.corrugationDetails.push(itt);
            });
          }

          printDataObj.corrugationNumber = item.corrugationNumber || 0;
          printDataObj.corrugationSize = item.corrugationSize || "";
          printDataObj.heightDirection = item.heightDirection || "";
        }

        delete printDataObj.formings;
        delete printDataObj.processFlow;
        delete printDataObj.materials;
        delete printDataObj.parts;
        delete printDataObj.model;
        this.printRule.forEach((res) => {
          if (printDataObj.printRuleId === res.id) {
            printDataObj.printRuleId = res.name || "";
          }
        });
        printTemplate.main.push(printDataObj); // 工单
        // 打印
        const date = new Date();
        const templateId = printValue.reportId; // 'b126f428713c41d2819ccb767ddd22ce'
        printTemplate.main[0].workRemark = form.workRemark;
        printTemplate.main[0].factory = localStorage.getItem("factory");
        printTemplate.main[0].loginUsername = localStorage.getItem("username");
        printTemplate.main[0].newTime = `${date.getFullYear()}-${
          date.getMonth() + 1
        }-${date.getDate()} ${date.getHours()}:${date.getMinutes()}:${date.getSeconds()}`; // 打印时间
        printTemplate.main[0].reviewPeople = form.reviewManName;

        if (transferRes.success) {
          printTemplate.main[0].customerName =
            transferRes.data.content.customerName;
          printTemplate.main[0].deliveryTime =
            transferRes.data.content.deliveryTime;
          printTemplate.main[0].partId = transferRes.data.content.partId;
          printTemplate.main[0].partName = transferRes.data.content.partName;
          printTemplate.main[0].prodName = transferRes.data.content.prodName;
          printTemplate.main[0].prodNumber =
            transferRes.data.content.prodNumber;
          printTemplate.main[0].workCode = transferRes.data.content.workCode;
          printTemplate.main[0].workId = transferRes.data.content.workId;
        }
        console.log("process", process);
        let _url =
          process.env.NODE_ENV === "development"
            ? process.env.VUE_APP_BASE_API
            : window.BASE_URL;
        // a = ch ; b = kz ; c =cz ; d  = kh 静态资源
        const ch = _url + "/fast/report/image/a.jpeg";
        const kz = _url + "/fast/report/image/b.jpeg";
        const cz = _url + "/fast/report/image/c.jpeg";
        const kh = _url + "/fast/report/image/d.jpeg";
        const defalutImage = _url + "/fast/report/image/e.jpeg";

        // 工艺
        let currentTabName = [];
        if (printTemplate.processFlow.length) {
          console.log(printTemplate.processFlow, "printTemplate.processFlow");
          currentTabName = printTemplate.processFlow.filter((item) => {
            if (item.processFlow) {
              return item;
            }
          });
        }
        printTemplate.processFlow = [...currentTabName];
        // 用料
        printTemplate.materials.map((item) => {
          console.log("item12345", item);
          if (item.silkFlowHv === "横向" && item.silkFlowLw === "长边") {
            this.$set(item, "image", ch);
          }
          if (item.silkFlowHv === "横向" && item.silkFlowLw === "宽边") {
            this.$set(item, "image", kh);
          }
          if (item.silkFlowHv === "纵向" && item.silkFlowLw === "长边") {
            this.$set(item, "image", cz);
          }
          if (item.silkFlowHv === "纵向" && item.silkFlowLw === "宽边") {
            this.$set(item, "image", kz);
          }
          if (item.partName) {
            // 印张数
            item.printzNumber = form.parts.filter(
              (fp) => fp.name === item.partName
            )[0].printzNumber;
          } else {
            item.printzNumber = "";
          }
        });
        const obj = [];
        this.arrayToNull(printTemplate.main);
        if (transferRes.success) {
          obj.push(printTemplate.main);
          this.arrayToNull(transferRes.data.content.afters);
          this.arrayToNull(transferRes.data.content.cuts);
          this.arrayToNull(transferRes.data.content.forms);
          this.arrayToNull(transferRes.data.content.prints);

          obj.push(transferRes.data.content.afters);
          obj.push(transferRes.data.content.cuts);
          obj.push(transferRes.data.content.forms);
          obj.push(transferRes.data.content.prints);
        } else {
          const _after = printTemplate.after.filter((item) => item.processName);
          if (_after.length === 0) {
            _after.push({
              printzNumber: 0,
              partName: "",
              goldCodesList: "",
              dieCode: "",
              processName: "",
              loss: 0,
              size: "",
              number: 0,
              remark: "",
              afterRemark: printTemplate.length
                ? printTemplate.after[0].afterRemark
                : "",
              postNum: 0,
              times: 0,
              dieIsOld: "",
              goldIsOld: "",
              out: "",
              qc: "",
            });
          }
          if (printTemplate.materials.length === 0) {
            printTemplate.materials.push({
              printzNumber: 0,
              silkFlowLw: "",
              silkFlowHv: "",
              materialName: "",
              partName: "",
              materialSize: "",
              workMaterialName: "",
              planNumber: "",
              purNumber: "",
              materialUnit: "",
              image: defalutImage,
            });
          }
          this.arrayToNull(printTemplate.main);
          this.arrayToNull(printTemplate.prepress);
          this.arrayToNull(printTemplate.cut);
          this.arrayToNull(printTemplate.print);
          this.arrayToNull(printTemplate.formings);
          this.arrayToNull(printTemplate.processFlow);
          this.arrayToNull(printTemplate.materials);
          this.arrayToNull(printTemplate.corrugationDetails);
          this.arrayToNull(_after);
          obj.push(printTemplate.main);
          obj.push(printTemplate.prepress);
          obj.push(printTemplate.cut);
          obj.push(printTemplate.print);
          obj.push(_after);
          obj.push(printTemplate.formings);
          obj.push(printTemplate.processFlow); // 工艺
          obj.push(printTemplate.materials); // 用料
          obj.push(printTemplate.corrugationDetails);
        }

        const params = {
          templateId: templateId,
          json: JSON.stringify(obj),
          format: "pdf",
          inline: true,
        };
        previewForm(params)
          .then((res) => {
            if (res.code == 0 && res.data) {
              const openUrl =
                process.env.NODE_ENV === "development"
                  ? process.env.VUE_APP_PRINT_REPORT_API
                  : window.PRINT_REPORT_API;
              window.open(`${openUrl}/pdf/${res.data}`);
            } else {
              Notification.error({
                title: res.msg,
              });
            }
            iframe.contentWindow.print();
          })
          .catch(() => {});
      }
    },

    // 获取联机工艺
    async getUnionPrs() {
      const res = await queryUnionPrsc();
      if (res.success) {
        this.unionPrs = res.data.content;
      }
    },
    // 获取物料项目类型
    queryWorkMate() {
      queryWorkMate().then((res) => {
        if (res.success) {
          this.matType = EnumToArray(res.data);
        }
      });
    },
    // 获取印刷标准
    getPrintRule() {
      workOption.getPrintRule().then((res) => {
        this.printRule = res.data.content;
      });
    },
    // 获取拼版策略
    queryPasteupType() {
      workOption.getPastUp().then((res) => {
        if (res.success) {
          this.pasteupType = EnumToArray(res.data);
        }
      });
    },
    // 调用模块接口
    getApi(data, type) {
      request({
        url: `${data.url}?${qs.stringify(data.params, { indices: false })}`,
        method: "get",
      }).then((res) => {
        if (type === "ready") {
          this.getData(this.selectedMach.id);
        }
      });
    },
    // 获取模块接口
    async getModelApi() {
      const res = await mesMethods.getModelApi("PRINT");
      if (res.success) {
        console.log(res.data.content, "apis");
        this.ModelApi = res.data.content;
      }
    },
    odChange(e) {
      this.showOeeBlock();
    },
    searchChange(e) {
      this.$forceUpdate();
    },
    blockChange() {
      this.blockShow = !this.blockShow;
      if (this.selectedMach.id && this.blockShow) {
        this.showOeeBlock();
      }
    },

    showOeeBlock() {
      if (this.blockShow) {
        this.$refs.oeeBlock.showPage(this.selectedMach.id, this.nowDate);
      } else {
        return;
      }
    },

    taskTap(task) {
      this.listData.forEach((item) => {
        if (item.isCheck) {
          item.isCheck = false;
          this.currentTask = null;
        }
      });
      this.$set(task, "isCheck", true);
      this.$set(task, "groupEnum", "PRINT");
      this.currentTask = task;
    },

    supaper() {
      if (this.currentTask && this.currentTask !== null) {
        this.$layer.iframe({
          content: {
            content: supper,
            parent: this,
            data: {
              currentTask: this.currentTask,
              isProduce: true
            },
          },
          area: defaultWindowSize(),
          title: "补纸申请",
          shade: true,
          shadeClose: false,
          offset: iframeLocation(),
          maxmin: true, // 开启最大化最小化
          minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
        });
      } else {
        this.$message.warning("请选择一条任务！");
      }
    },

    supple() {
      if (this.currentTask && this.currentTask !== null) {
        this.$layer.iframe({
          content: {
            content: supple,
            parent: this,
            data: {
              currentTask: this.currentTask,
              isProduce: true
            },
          },
          area: defaultWindowSize(),
          title: "补版申请",
          shade: true,
          shadeClose: false,
          offset: iframeLocation(),
          maxmin: true, // 开启最大化最小化
          minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
        });
      } else {
        this.$message.warning("请选择一条任务！");
      }
    },
    workRecord() {
      this.$refs.workFrom.openDialog();
    },

    queryOpter() {
      mesMethods.queryOptioner(this.selectedMach.id).then((res) => {
        if (res.success) {
          this.opters = res.data.content;
          //开启到岗报工 就不走原来的逻辑
          if (this.reportWorkState) {
            this.getWorkPeoples();
            return;
          }
          // 操作人 = 默认为登录的用户优先 + 机器绑定人+排班绑定人员 + 手动选择的
          let arr = [];
          // 判断登录用户是否在下拉选项中
          const user = this.opters.find(
            (el) => el.id == this.$store.state.user.user.id
          );
          if (user) {
            arr = [user];
          }
          // 判断是否有机器绑定和排班绑定人（通过workDefault字段判断）
          if (this.opters.filter((item) => item.workDefault).length > 0) {
            arr = [...arr, ...this.opters.filter((item) => item.workDefault)];
          }
          // 判断是否有手动选择的
          if (this.task) {
            if (this.task.peoples && this.task.peoples.length > 0) {
              arr = [...arr, ...this.task.peoples];
            }
            this.task.peoples = [...new Set(arr)];
          }
        }
      });
    },

    // 计算列表显示条数--若使用rem，则无法有效计算，所以弃用
    calcListPageSize(itemH) {
      const h = window.innerHeight - 270;
      console.log("高度", h);
      const size = Math.floor(h / itemH);
      console.log(size);
      this.queryParams.size = size;
    },

    // 报工
    finishWork() {
      if (this.task.workId) {
        const reg = /^[0-9][0-9]*$/;
        try {
          Object.keys(this.task).forEach((key) => {
            if (key === "loss") {
              if (this.task[key] === "" || Number(this.task[key]) >= 0) {
                this.task[key] = Number(this.task[key]) || "";
              } else {
                throw new Error("折损数格式不对");
              }
            }
            if (key === "finish") {
              if (this.task[key] === "" || reg.test(Number(this.task[key]))) {
                this.task[key] = Number(this.task[key]) || "";
              } else {
                // throw new Error('完成数格式不对')
              }
            }
          });
          mesMethods.finish(this.task).then((res) => {
            if (res.success) {
              if (this.selectedMach.boxCode) {
                this.operationAbutment(
                  this.selectedMach.boxCode,
                  this.task.planId,
                  "报工"
                );
              }
              this.$message.success("已报工！");
              const finishTotal =
                Number(res.data.content.finishTotal) +
                Number(res.data.content.lossTotal);
              if (
                this.task.receipt &&
                res.data.content.planFinishNumber == finishTotal
              ) {
                //判断当前工艺印任务都完成
                mesMethods
                  .printProcessWhetherComplete(
                    res.data.content.workId,
                    this.task.partId
                  )
                  .then((r) => {
                    if (r.success) {
                      if (r.data.content) {
                        this.$refs.receiptDialog.showDialog(res.data.content);
                      }
                    }
                  });
              }
              if (this.ModelApi.length > 0) {
                // 打印二维码
                this.printQrcode();
              }
              this.saveMach();
              if (this.ModelApi) {
                this.ModelApi.some((el) => {
                  // 完成
                  if (el.triggerNode === "FINISH") {
                    const params = {
                      planId: this.task.planPrintId,
                      group: "PRINT",
                    };
                    this.getApi({ url: el.url, params });
                    return true;
                  }
                });
              }
              this.getData(this.selectedMach.id);
              this.currentTask = null;
            }
          });
        } catch (err) {
          return this.$message.warning(`${err.message}`);
        }
      }
    },
    async getMachFinish(id) {
      const res = await mesMethods.getMachFinish(id);
      // console.log(res)
      if (res.success) {
        this.machFinish = res.data.content;
      }
    },
    /* 设备下半部分信息 */
    async getChine(id) {
      const res = await mesMethods.getChine(id);
      if (res.success) {
        Object.assign(this.facilityData, res.data.content);
      }
    },
    // 获取设备数据采集信息
    async getKanChine() {
      if (this.selectedMach.boxCode) {
        const { data: res } = await axios(
          `${window.InstrumentData_URL}/GetDeviceData?boxcode=${this.selectedMach.boxCode}`
        );
        if (res.success) {
          for (let key in res.data) {
            Object.keys(res.data).forEach((key) => {
              if (key == "设备状态") {
                this.facilityData["设备状态"] = res.data[key];
              } else if (key == "生产数量") {
                this.machineYieldNum = padLeft(
                  Number(res.data["生产数量"].split(" ")[0]).toFixed(0),
                  7
                ).split("");
              } else if (key == "生产速率") {
                this.facilityData["生产速度"] = res.data[key];
              } else {
                const isFlag = this.facilityData.stateArr.find(
                  (item) => item.label == key
                );
                if (
                  this.facilityData.stateArr.length < 12 &&
                  isFlag == undefined
                ) {
                  this.facilityData.stateArr.push({
                    label: key,
                    value: res.data[key],
                  });
                }
              }
            });
          }
        }
      } else {
        this.facilityData["设备状态"] = "关机";
        this.facilityData["生产速度"] = "";
        this.facilityData.stateArr = [];
        this.machineYieldNum = [0, 0, 0, 0, 0, 0, 0];
      }
    },
    // 开工
    async getWork(data) {
      if (this.getWorkLoading) return;
      this.getMachFinish(this.selectedMach.id);
      if (data.state === 0) {
        this.getWorkLoading = true;
        const res = await mesMethods.workReady({
          machId: data.machId,
          planId: data.id,
        });

        if (res.success) {
          this.task = res.data.content;
          data.state = 1;
          this.queryOpter();
          this.handlLoss();
          if (this.selectedMach.boxCode) {
            this.operationAbutment(
              this.selectedMach.boxCode,
              this.task.planId,
              "准备"
            );
          }
          if (this.ModelApi) {
            this.ModelApi.some((el) => {
              // 准备
              if (el.triggerNode === "READY") {
                const params = {
                  planId: data.id,
                  group: "PRINT",
                };
                this.getApi({ url: el.url, params }, "ready");
                return true;
              }
            });
          }
        }
        this.getWorkLoading = false;
      } else if (data.state === 1) {
        this.getWorkLoading = true;
        const res = await mesMethods.work({
          machId: data.machId,
          planId: data.id,
        });
        if (res.success) {
          this.task = res.data.content;
          this.queryOpter();
          this.handlLoss();

          data.state = 2;
        }
        this.getWorkLoading = false;
      } else {
        this.$message({
          message: "该任务正在生产中",
          type: "success",
        });
      }
    },

    getMachById(id) {
      crudMachine.queryByMachineId(id).then((res) => {
        if (res.success) {
          this.queryMachineState();
          this.selectedMach = res.data.content;
          this.getKanChine();
        }
      });
    },

    machChange(e) {
      this.getKanChine();
      this.queryParams.current = 1;
      this.getData(e.id);
      if (e.errorStates && e.errorStates.length === 0) {
        this.headerData.forEach((item) => (item.state = false));
      } else {
        if (e.errorStates && e.errorStates.length > 0) {
          this.headerData.forEach((item) => {
            e.errorStates.some((key) => item.key === key)
              ? (item.state = true)
              : (item.state = false);
          });
        }
      }
    },

    // 获取印刷设备
    getPrintMachine() {
      mesMethods.queryPrintMachine().then((res) => {
        if (res.success) {
          this.machineList = res.data.content;
          // 从本地缓存中读取设备Id
          const machId = localStorage.getItem("printMachId");
          // 如果缓存的id包含在机器列表中 那可以请求它的数据 如果没有 就默认请求机器列表中的第一个
          const flag = this.machineList.some((item) => item.id === machId);
          if (machId !== null && flag) {
            this.getMachById(machId);
            this.getData(machId);
          } else {
            this.getMachById(this.machineList[0].id);
            this.getData(this.machineList[0].id);
          }
        }
      });
    },
    // 获取所有印刷设备任务数
    async queryMachineTasknum() {
      const res = await mesMethods.queryMachineTasknum();
      if (res.success) {
        this.allMachineTasknum = res.data.content;
      }
    },

    async getData(machId) {
      if (machId !== null) {
        this.$set(this.queryParams, "machId", machId);
      }
      this.listDataLoading = true;
      // 列表最后一页最后一个生产后最后一页就没数据来 所以在请求数据的时候current页要往前减一页
      if (this.listData.length === 1 && this.queryParams.current >= 2) {
        this.queryParams.current--;
      }
      const res = await mesMethods.query(this.queryParams);
      if (res.success) {
        if (res.data.content.length > 0) {
          res.data.content.forEach((item) => {
            let str = "";
            item.partName ? (str = str + item.partName) : "";
            item.processName ? (str = str + "/" + item.processName) : "";
            item.setNo ? (str = str + "-" + item.setNo) : "";
            item.face ? (str = str + "" + item.face) : "";
            this.$set(item, "title", str);
          });
          mesMethods.detail(machId).then((res) => {
            if (res.success) {
              if (res.data.content) {
                this.task = res.data.content;
                if (this.task.businessType == "GRAVURE") {
                  this.$set(this.task, "finish", 0);
                }
              } else {
                this.task = { ...this.taskCopy };
              }
              this.activeMachFin = this.selectedMach.id;
              this.getMachFinish(this.selectedMach.id);
              this.getChine(this.selectedMach.id);
              this.queryOpter();
              this.handlLoss();
            }
          });
        } else {
          this.activeMachFin = machId;
          this.getChine(machId);
          this.task = { ...this.taskCopy };
        }
        res.data.content.forEach((item) => {
          console.log("item.progress = ", item.progress);
          item.progress = Number(item.progress);
          if (item.progress < 0) {
            item.progress = 0;
          }
          if (item.progress > 100) {
            item.progress = 100;
          }
        });
        this.listData = res.data.content;
        this.total = res.data.totalElements;
      }
      this.listDataLoading = false;
    },

    // 获取时分
    getTime(date) {
      const time = date.replace(" ", ":").replace(/\:/g, "/").split("/");
      const shi = time[3];
      const fen = time[4];
      const rst = shi + ":" + fen + "";
      return rst;
    },

    pageChange(val) {
      this.queryParams.current = val;
      // const machId = localStorage.getItem('printMachId')
      // this.getData(machId)
      this.getData(this.selectedMach.id);
    },

    handleSizeChange(val) {
      this.queryParams.size = val;
      // const machId = localStorage.getItem('printMachId')
      // this.getData(machId)
      this.getData(this.selectedMach.id);
    },

    // 跳转全景
    toFullView(id) {
      const text = this.$router.resolve({
        path: "/fullview",
        query: {
          id,
        },
      });
      // 打开一个新的页面
      window.open(text.href, "_blank");
    },
    // 保存当前的设备id只本地
    setMachineId() {
      if (this.selectedMach.id) {
        // 将选择的设备id存储到本地缓存
        localStorage.setItem("printMachId", this.selectedMach.id);
        this.$message({
          message: "缓存成功",
          type: "success",
        });
      }
    },
    // 显隐其他工作量
    showOtherWorkload() {
      let data = {
        workGroup: "PRINT",
        oprate: "add",
      };
      if (this.task.workId) {
        data.workId = this.task.workId;
        data.workCode = this.task.workCode;
        data.prodName = this.task.prodName;
        data.prodId = this.task.prodId;
      }
      this.$layer.iframe({
        content: {
          content: otherworkloadForm,
          parent: this,
          data,
        },
        area: ["480px", "750px"],
        title: "其他工作量",
        shade: true,
        shadeClose: false,
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
        backgroundColor: "#fff",
      });
    },
    // 查询印机状态枚举
    async queryMachineState() {
      const res = await queryMachineState();
      if (res.success) {
        const arr = [];
        Object.keys(res.data).forEach((key) => {
          const obj = {
            key: key,
            title: res.data[key],
            state: false,
          };
          if (this.selectedMach.errorStates.some((item) => item === key)) {
            obj.state = true;
          }
          arr.push(obj);
        });
        this.headerData = arr;
      }
    },
    // 当前印机状态改变
    async changeMachineState(data) {
      if (data.key == "LEAVEPOST" && this.reportWorkState) {
        this.$nextTick(() => {
          this.$refs.reportPeopleDialog.showDialog(this.selectedMach.id);
        });
        return;
      }
      const arr = [];
      data.state ? (data.state = false) : (data.state = true);
      this.headerData
        .filter((item) => item.state)
        .forEach((item) => arr.push(item.key));
      const res = await crudMachine.changeMachineState(
        arr,
        this.selectedMach.id
      );
      if (res.success) {
        const res2 = await mesMethods.queryPrintMachine();
        if (res2.success) {
          this.machineList = res2.data.content;
        }
        this.$message({
          message: "修改成功",
          type: "success",
          duration: 1000,
        });
      }
    },
    // 点击折损/完成 显示输入框
    taskInputFocus(e) {
      let lossRes = "";
      let finishRes = "";
      let peopleRes = "";
      e.path.forEach((item) => {
        if (item.className && item.className.includes("taskloss-block")) {
          lossRes = true;
        }
        if (item.className && item.className.includes("taskfinish-block")) {
          finishRes = true;
        }
        if (item.className && item.className.includes("taskpeople-block")) {
          peopleRes = true;
        }
      });
      if (lossRes) {
        this.showTaskLoss = true;
        this.showTaskFinish = false;
        this.$nextTick(() => this.$refs.taskLoss.focus());
        return false;
      } else if (finishRes) {
        this.showTaskFinish = true;
        this.showTaskLoss = false;
        this.$nextTick(() => this.$refs.taskFinish.focus());
        return false;
      } else if (peopleRes) {
        this.showTaskLoss = false;
        this.showTaskFinish = false;
        this.$nextTick(() => {
          this.$refs.taskPeoples.visible = true;
        });
        return false;
      } else {
        this.showTaskLoss = false;
        this.showTaskFinish = false;
      }
    },
    // pdf显示前的操作
    async showPDF(item, type) {
      // 演示代码 开始
      if (type === "PPF") {
        openWindowsLink(
          "/mes/pack/greenPack/baozhuang.ppf",
          `${item.workCode}_${item.partId}.ppf`
        );
      } else {
        window.open("/mes/pack/greenPack/daban.pdf");
        // openWindowsLink(
        //   "/mes/pack/greenPack/daban.pdf",
        //   `${item.workCode}_${item.partId}.pdf`
        // );
      }
      // 演示代码 结束
      return;

      const res = await mesMethods.getFiles(type, item.partId, item.workId);
      if (res.success) {
        if (res.data.content.length > 0) {
          if (type == "PDF") {
            res.data.content.forEach((item) => {
              window.open(item.path);
            });
          } else {
            this.pdf.files = res.data.content;
            this.pdf.current = this.pdf.files[0].path;
            this.pdf.show = true;
          }
        } else {
          this.$message({
            message: "暂无文件",
            type: "warning",
          });
        }
      }
    },
    // pdf向左
    handlePre() {
      this.pdf.count -= 1;
      this.pdf.current = this.pdf.files[this.pdf.count].path;
    },
    // pdf向右
    handleNext() {
      this.pdf.count += 1;
      this.pdf.current = this.pdf.files[this.pdf.count].path;
    },
    // 关闭pdf时的操作
    closePDF() {
      this.pdf.count = 0;
      this.pdf.show = false;
    },
    // 取消准备
    async cancelStart() {
      const res = await mesMethods.cancelFinish(this.task.planPrintId);
      if (res.success) {
        this.$message.success("取消成功");
        this.getData(this.selectedMach.id);
        this.machineYieldNum = [0, 0, 0, 0, 0, 0, 0];
      }
    },
    // 处理加急挂起原因
    handleEmergState(data) {
      if (data.emergState === "STOP") {
        return `挂起原因：${data.emergRemark}`;
      }
      if (data.emergState === "URGENT") {
        return `加急原因：${data.emergRemark}`;
      }
      return "";
    },
    handlLoss() {
      // 折损
      if (this.task) {
        this.task.loss = 0;
        if (this.task.businessType == "GRAVURE") {
          return;
        }
        // 套数:套数计划-套数累计-折损累计-折损实际
        this.task.finish =
          (this.task.planFinishNumber || 0) -
          (this.task.finishTotal || 0) -
          (this.task.lossTotal || 0) -
          (this.task.loss || 0);
      }
    },
    // 折损数值变化计算完成数
    lossChange(val) {
      this.task.finish =
        (this.task.planFinishNumber || 0) -
        (this.task.finishTotal || 0) -
        (this.task.lossTotal || 0) -
        (this.task.loss || 0);
    },
    // 报工成功调用
    async saveMach() {
      const params = {
        machId: this.selectedMach.id,
        group: "PRINT",
      };
      const res = await saveMachPlans(params);
      if (res.success) {
        console.log(res);
      }
    },
    // 查看sop
    async showSop(row) {
      const res = await getWork(row.workId);
      if (res.success) {
        let i = 0;
        res.data.content.parts.some((item, index) => {
          if (row.partId === item.id) {
            i = index;
            return true;
          }
        });
        const params = {
          currentPart: res.data.content.parts[i],
          pricingFormingDtoList: res.data.content.formings,
          prodName: res.data.content.prodName,
          workCode: res.data.content.code,
          state: res.data.content.state,
        };
        params.currentPart = Object.assign(params.currentPart, {
          pricingPrepressDtoList: params.currentPart.prepressDtos,
          pricingPrintDtoList: params.currentPart.printDtos,
          pricingAfterDtoList: params.currentPart.afterDtos,
        });
        this.$refs.sopDialog.openDialog(params, "print", row.processName);
      }
    },
    async printQrcode() {
      console.log("this.task.planPrintId", this.task);
      if (this.task.state !== 2) {
        this.$message({
          message: "请先生产",
          type: "warning",
        });
        return;
      }
      if (this.task.planPrintId) {
        const res = await mesMethods.queryQrcode(
          "PRINT",
          this.task.planPrintId
        );
        if (res.success) {
          const qrcode = res.data.content;
          if (!qrcode) {
            /* this.$message({
              message: '当前任务可能不是凹印工单任务',
              type: 'warning'
            })*/
            return;
          }
          let peoples = "";
          this.task.peoples.forEach((item) => {
            this.opters.forEach((p) => {
              if (item == p.id) {
                peoples += p.username + " ";
              }
            });
          });
          const arr = [];
          const obj = [];
          obj.push({
            qrcode: qrcode,
            customerName: this.task.customerName || "",
            paper: this.task.paper || "",
            prodName: this.task.prodName || "",
            prodSpec: this.task.prodSpec || "",
            title: this.task.partName || "",
            // title: this.task.title || '',
            workCode: this.task.workCode || "",
            orderCode: this.task.orderCode || "",
            moldingSize: this.task.moldingSize || "",
            finish: this.task.finish || 0,
            processDesc: this.task.processDesc || "",
            name: this.selectedMach.name || "",
            peoples: peoples || "",
            start: this.task.start || "",
          });
          arr.push(obj);
          const params = {
            templateId: "4f3113101a3143f4a9a31c7f91bd7581",
            json: JSON.stringify(arr),
            format: "pdf",
            inline: true,
          };
          previewForm(params)
            .then((res) => {
              if (res.code == 0 && res.data) {
                window.open(
                  `${
                    process.env.NODE_ENV === "development"
                      ? process.env.VUE_APP_PRINT_REPORT_API
                      : window.PRINT_REPORT_API
                  }/pdf/${res.data}`
                );
              } else {
                Notification.error({
                  title: res.msg,
                });
              }
            })
            .catch(() => {});
        }
      }
    },
    // 输入框数字保留两位小数
    check_price(name, num) {
      var price = "" + num;
      price = price
        .replace(/[^\d.]/g, "") // 清除“数字”和“.”以外的字符
        .replace(/\.{2,}/g, ".") // 只保留第一个. 清除多余的
        .replace(".", "$#$")
        .replace(/\./g, "")
        .replace("$#$", ".")
        .replace(/^(\-)*(\d+)\.(\d\d).*$/, "$1$2.$3"); // 只能输入两个小数
      if (price.indexOf(".") < 0 && price != "") {
        // 以上已经过滤，此处控制的是如果没有小数点，首位不能为类似于 01、02的金额
        price = parseFloat(price);
      }
      this.task[name] = price;
    },
    async showFileDialog(item, type) {
      let res = null;
      let title = "";
      if (type == "刀模") {
        res = await mesMethods.partDie(item.partId);
        title = "刀模信息";
      } else if (type == "烫金") {
        res = await mesMethods.partGold(item.partId);
        title = "烫金信息";
      } else {
        res = await mesMethods.getPartRoller(item.partId);
        title = "版辊信息";
      }
      if (res.success) {
        if (res.data.content.length < 1) {
          this.$message({
            message: `未查询到${title}`,
            type: "warning",
          });
        } else {
          this.$nextTick(() => {
            this.$refs.fileDialog.showDialog(title, res.data.content);
          });
        }
      }
    },
    async getEnvironmentInfo() {
      const { data } = await axios(
        `${window.InstrumentData_URL}/GetInstrumentData?key=582D3446B94C`
      );
      if (data.success) {
        this.temperatureData = data.data;
      }
    },
    async getWorkPeoples() {
      const res = await getWorkPeoples(this.selectedMach.id);
      if (res.success) {
        this.task.peoples = res.data.content;
      }
    },
    async deleteWorkPeoples() {
      const res = await deleteWorkPeoples(this.selectedMach.id);
      if (res.success) {
        this.$message({
          message: "离岗成功",
          type: "success",
        });
        this.getWorkPeoples();
      }
    },
    operationAbutment(boxcode, planId, type) {
      axios(
        `${window.InstrumentData_URL}/${
          type == "准备" ? "ready" : "finish"
        }?boxcode=${boxcode}&planid=${planId}`
      );
    },
    async getProcess(processId) {
      if (processId) {
        const res = await appearPartApi.process(processId);
        if (res.success) {
          this.processDetails = res.data.content;
        }
      } else {
        this.processDetails = {
          grade: [],
        };
      }
    },
  },
};
</script>

<style lang="scss" scoped>
@import "@/assets/styles/pageStyle/mes-print-main.scss";
.popover {
  display: flex;
  align-items: center;
  line-height: 0;
  ::v-deep .el-popover__reference-wrapper {
    display: flex;
    align-items: center;
  }
}
.add_popper {
  li {
    cursor: pointer;
    font-size: 14px;
    line-height: 24px;
    height: 24px;
    // padding: 0 16px;
    transition: all 0.3s;
    &:hover {
      color: #606266;
    }
  }
}
.selectTitle {
  display: flex;
  span {
    display: inline-block;
    min-width: 100px;
    font-weight: 600;
    font-size: 16px;
    text-align: center;
    padding: 5px 0;
  }
}
// pdf按钮
.mat_item {
  position: relative;

  .open-pdf,
  .open-ppf {
    position: absolute;
    right: 0.04rem;
    top: 0.04rem;
    padding: 0.01rem 0.02rem;
    border: 0.01rem solid #969494;
    font-size: 0.1rem;
    border-radius: 0.05rem;
    cursor: pointer;
    min-width: 0.3rem;
    text-align: center;
  }

  .open-ppf {
    top: 0.25rem;
  }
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

::-webkit-scrollbar-thumb {
  background-color: #b5b1b1;
}

.num-input {
  justify-content: flex-end;
  position: relative;

  .el-input {
    ::v-deep .el-input__inner {
      text-align: right;
      color: #9d9d9d;
      border: none;
      background-color: #efefef;
      font-size: 30px;
    }
  }

  .loss-div,
  .finish-div {
    position: absolute;
    right: 0;
    text-align: right;
    top: -5px;
    width: 100%;
    font-size: 34px;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
    border: none !important;
    padding: 0 !important;
  }
}

#suppDialog {
  ::v-deep .el-dialog__body {
    padding: 0;
  }
}
</style>
<style>
/* 消息提示 */
.el-message .el-icon-success {
  font-size: 20px !important;
}

.el-message .el-icon-warning {
  font-size: 20px !important;
}
</style>
<style rel="stylesheet/scss" lang="scss">
@import "@/assets/styles/pageStyle/mes-print-ele-recover.scss";

// 提示框图表大小
.el-message--warning {
  font-size: 14px;
}

.peoples-select {
  min-width: 100px !important;
}

.taskloss-block,
.taskfinish-block,
.taskpeople-block:hover {
  cursor: pointer;
}
</style>
