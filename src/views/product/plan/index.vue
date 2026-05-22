<template>
  <div
    v-loading="allLoading"
    class="plan_container"
    style="background-color: #ededed"
    element-loading-text="拼命加载中"
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.5)"
  >
    <header>
      <div class="tabs-tbns">
        <div
          :class="{ active_btn: echartsShow }"
          class="tbn_one"
          @click="echartsShow = true"
        >
          甘特图
        </div>
        <div :class="{ active_btn: !echartsShow }" @click="echartsShow = false">
          列表
        </div>
      </div>
      <div
        class="logo_box"
        :style="'background-image:url(' + headerLogo + ');'"
      >
        <div class="header-btns">
          <div class="hdbtn-item" @click="isShowMt = true">物料计划</div>
          <div class="hdbtn-item" @click="isShowOt = true">外协计划</div>
        </div>
      </div>
      <div class="right_box">
        <div class="statis_data">
          <div
            v-for="(item, index) in headerData"
            v-show="item.show"
            :key="index"
            class="statis_item"
          >
            <div class="inner_item">
              {{ item.val }}
            </div>
            {{ item.title }}
          </div>
        </div>
        <div class="time_box ml-15">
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
      <split-pane
        :min-percent="0"
        :max-percent="35"
        :default-percent="defaultSplitVal"
        split="vertical"
      >
        <!-- 左侧  -->
        <template slot="paneL">
          <div v-loading="leftLoading" class="left_con">
            <!-- 头部筛选 -->
            <div class="option">
              <div class="condition">
                <div class="con_tit">
                  <div
                    :class="{ currentTab: tabVal === 'sheetList' }"
                    class="con_tit-item"
                    @click="tabVal = 'sheetList'"
                  >
                    主计划
                  </div>
                  <div
                    :class="{ currentTab: tabVal === 'reply' }"
                    class="con_tit-item"
                    @click="tabVal = 'reply'"
                  >
                    交期应答
                  </div>
                </div>
                <el-input
                  v-model="queryParams.blurry"
                  style="min-width: 120px; width: 15%"
                  size="mini"
                  placeholder="请输入内容"
                  suffix-icon="el-icon-search"
                  @keyup.enter.native="query"
                  @blur="query"
                />
                <!-- 车间选择 -->
                <treeselect
                  v-model="queryParams.deptId"
                  :options="depts"
                  style="min-width: 85px; width: 15%"
                  placeholder="车间"
                  @input="query"
                />
                <!-- 产线选择 -->
                <el-select
                  v-model="queryParams.lineId"
                  clearable
                  style="min-width: 85px; width: 15%"
                  size="mini"
                  placeholder="产线"
                  @visible-change="getLine"
                  @change="lineIdChange"
                >
                  <!-- @change="query" -->
                  <el-option
                    v-for="item in lineData"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                    :disabled="!item.enabled"
                  />
                </el-select>
                <!-- 工艺二级筛选 -->
                <el-select
                  v-model="queryParams.processId"
                  clearable
                  style="min-width: 85px; width: 15%"
                  size="mini"
                  placeholder="工艺"
                  @change="query"
                >
                  <el-option
                    v-for="item in craftData"
                    :key="item.id"
                    :label="item.processName"
                    :value="item.processId"
                  />
                </el-select>
              </div>
              <div v-show="tabVal === 'sheetList'" class="filter">
                <div class="radio_group">
                  <el-radio-group
                    v-model="queryParams.planStateEnum"
                    size="mini"
                    @change="query"
                  >
                    <el-radio
                      class="ml-10"
                      label="HALF"
                    >{{
                      queryParams.planStateEnum === "HALF"
                        ? `已部分排入(${total})`
                        : `已部分排入`
                    }}
                    </el-radio>
                    <el-radio
                      label="NO"
                    >{{
                      queryParams.planStateEnum === "NO"
                        ? `未排入(${total})`
                        : `未排入`
                    }}
                    </el-radio>
                    <el-radio
                      label="OK"
                    >{{
                      queryParams.planStateEnum === "OK"
                        ? `已全部排入(${total})`
                        : `已全部排入`
                    }}
                    </el-radio>
                  </el-radio-group>
                  <el-checkbox
                    v-model="queryParams.isBack"
                    class="isback-checkbox"
                    size="mini"
                    @change="query"
                  >显示驳回</el-checkbox>
                </div>
              </div>
            </div>
            <!-- 列表 -->
            <ul ref="plist">
              <template>
                <li
                  v-for="(item, index) in workSheetPlanList"
                  :key="index"
                  :class="{
                    li_check: item.isCheck, //勾选
                    li_light_heght: item.workId === currrentWorkId, //已排入鼠标悬浮
                    li_inverted: item.inverted, //倒排未保存
                    li_walkthrough: item.walkthrough, //预排未保存
                  }"
                  @mouseenter="handleMouseEnter(item)"
                  @mouseleave="handlMouseLeave(item)"
                >
                  <div
                    class="proc_data"
                    @click="sheetTabCheck(item)"
                    @contextmenu.prevent="listRightMenu($event, item)"
                  >
                    <div class="proc_state">
                      <div
                        v-show="item.emergState === 'STOP'"
                        class="state stop"
                        @mouseenter="handleShowReason($event, item)"
                        @mouseleave="reasonTooltip.show = false"
                      >
                        挂起
                      </div>
                      <div
                        v-show="item.emergState === 'URGENT'"
                        class="state emergy"
                        @mouseenter="handleShowReason($event, item)"
                        @mouseleave="reasonTooltip.show = false"
                      >
                        加急
                      </div>
                      <div v-show="item.isBack" class="state emergy">驳回</div>
                    </div>
                    <div class="proc_title" style="padding: 0 10px 0 0">
                      <el-tooltip
                        :disabled="!showTip"
                        placement="top"
                        :content="`工单号：${item.code}`"
                      >
                        <div class="title_item text_hidden">
                          {{ item.code | splitString }}
                        </div>
                      </el-tooltip>
                      <el-tooltip
                        :disabled="!showTip"
                        placement="top"
                        :content="`订单号：${item.orderCode}`"
                      >
                        <div class="title_item text_hidden">
                          {{ item.orderCode | splitString }}
                        </div>
                      </el-tooltip>
                    </div>
                    <div class="proc_title back_shu" style="padding: 0">
                      <div class="title_item text_hidden">
                        <el-tooltip
                          :disabled="!showTip"
                          placement="top"
                          :content="`客户名称：${item.customerName}`"
                        >
                          <span>{{ item.customerName }}</span>
                        </el-tooltip>
                      </div>
                      <div class="title_item text_hidden">
                        <el-tooltip
                          :disabled="!showTip"
                          placement="top"
                          :content="`产品名称：${item.prodName}`"
                        >
                          <label>{{ item.prodName }}</label>
                        </el-tooltip>
                      </div>
                    </div>
                    <el-tooltip
                      :disabled="!showTip"
                      placement="top"
                      content="交货日期"
                    >
                      <div
                        class="proc_time back_shu"
                        :style="{
                          color:
                            item.deliveryWarn > 0
                              ? 'green'
                              : item.deliveryWarn === 0
                                ? 'orange'
                                : 'red',
                        }"
                      >
                        <div class="time_day">
                          {{ item.deliveryTime | parseTime("{d}") }}
                        </div>
                        <div class="time_year">
                          <div>
                            {{ item.deliveryTime | parseTime("{y}-{m}") }}
                          </div>
                          <span class="ex_day"> 日 </span>
                          <span class="ex">
                            {{ item.deliveryTime | parseTime("{h}:{i}") }}
                          </span>
                        </div>
                      </div>
                    </el-tooltip>
                    <div class="proc_size back_shu">
                      <el-tooltip
                        class="item"
                        :disabled="!showTip"
                        effect="dark"
                        content="任务条数"
                        placement="top-start"
                      >
                        <div class="prod_num text_hidden">
                          {{ item.prodNumber }}
                        </div>
                      </el-tooltip>
                      <el-tooltip
                        class="item"
                        effect="dark"
                        :disabled="!showTip"
                        content="产品尺寸"
                        placement="top-start"
                      >
                        <div class="prod_size text_hidden">
                          {{ item.prodSpec }}
                        </div>
                      </el-tooltip>
                    </div>
                    <div class="part_process_limit">
                      <div class="part_process">
                        <el-tooltip
                          :disabled="!showTip"
                          placement="top"
                          content="总工艺"
                        >
                          <div class="part_item">
                            <span class="item_title">工艺:</span><span class="item_val">{{
                              item.processSumNum
                            }}</span>
                          </div>
                        </el-tooltip>
                        <div class="part-description">
                          <el-tooltip
                            :disabled="!showTip"
                            class="item"
                            effect="dark"
                            content="未开始工艺"
                            placement="top-start"
                          >
                            <div style="background-color: #9d9b99">
                              {{ item.noNumber }}
                            </div>
                          </el-tooltip>
                          <el-tooltip
                            :disabled="!showTip"
                            class="item"
                            effect="dark"
                            content="生产中工艺"
                            placement="top-start"
                          >
                            <div style="background-color: #d48b05">
                              {{ item.halfFinishNumber }}
                            </div>
                          </el-tooltip>
                          <el-tooltip
                            :disabled="!showTip"
                            class="item"
                            effect="dark"
                            content="已完成工艺"
                            placement="top-start"
                          >
                            <div style="background-color: #0c8e00">
                              {{ item.finishNumber }}
                            </div>
                          </el-tooltip>
                          <el-tooltip
                            :disabled="!showTip"
                            class="item"
                            effect="dark"
                            content="外协数量"
                            placement="top-start"
                          >
                            <div style="background-color: #6d6d6d">
                              {{ item.outNumber || 0 }}
                            </div>
                          </el-tooltip>
                        </div>
                      </div>
                      <div class="part_limit">
                        <el-tooltip
                          :disabled="!showTip"
                          class="item"
                          effect="dark"
                          content="极限预警"
                          placement="top-start"
                        >
                          <div
                            :style="{
                              color: item.limitWarn > 0 ? 'green' : 'red',
                            }"
                          >
                            {{ item.limit }}
                          </div>
                        </el-tooltip>
                      </div>
                    </div>
                  </div>
                  <div class="part_info">
                    <el-tooltip
                      :disabled="!showTip"
                      class="item"
                      effect="dark"
                      content="跳转全景页"
                      placement="top-start"
                    >
                      <el-button
                        class="to-fullview"
                        size="mini"
                        type="info"
                        icon="el-icon-tickets"
                        circle
                        style="background-color: #666666; padding: 2px"
                        @click="toFullView(item.workId)"
                      />
                    </el-tooltip>
                    <!-- 折叠面板 -->
                    <el-collapse>
                      <el-collapse-item>
                        <template slot="title">
                          <div
                            style="
                              width: calc(100% - 50px);
                              overflow-x: auto;
                              height: 26px;
                              white-space: nowrap;
                            "
                          >
                            <el-tag
                              v-for="(e, i) in item.parts"
                              :key="i"
                              size="mini"
                              effect="plain"
                              type="info"
                            >{{ e.name }}</el-tag>
                          </div>
                        </template>

                        <div
                          v-for="(ele, idx) in item.parts"
                          :key="idx"
                          class="part_info_item"
                        >
                          <el-checkbox
                            v-model="ele.partsChecked"
                            :disabled="
                              ele.walkthrough || ele.inverted || ele.showChecked
                            "
                            @change="partsCheckedChange(ele.partsChecked, item)"
                          >
                            <div class="check_label">
                              <el-tooltip
                                class="item"
                                effect="dark"
                                :content="ele.name"
                                placement="top"
                              >
                                <div>
                                  {{ ele.name }}
                                </div>
                              </el-tooltip>
                              <!-- sop -->
                              <el-tooltip
                                :disabled="!showTip"
                                class="item"
                                effect="dark"
                                content="查看作业指导书"
                                placement="top"
                              >
                                <div
                                  class="btn_sop"
                                  @click.stop.prevent="procSop(ele, item)"
                                >
                                  <i class="el-icon-s-help" />
                                </div>
                              </el-tooltip>
                            </div>
                            <el-tag
                              v-for="(x, i) in ele.partItem"
                              :key="i"
                              effect="dark"
                              size="mini"
                              :color="x.produceColor"
                            >{{ x.processName }}</el-tag>
                          </el-checkbox>
                        </div>
                      </el-collapse-item>
                    </el-collapse>
                  </div>
                  <div
                    class="part_info"
                    style="padding-top: 0; padding-bottom: 5px"
                  >
                    <!-- <el-button
                      size="mini"
                      type="info"
                      icon="el-icon-tickets"
                      circle
                      style="background-color: #666666;padding:2px;visibility: hidden;"
                    /> -->
                    <!-- 非合版工单成型 -->
                    <div
                      v-show="!item.isUnion"
                      class="part_info_item"
                      style="width: 95%; margin-right: 3px"
                    >
                      <el-checkbox
                        v-model="item.formingsChecked"
                        :disabled="item.showFormingsChecked"
                        @change="formingCheckedChange(item)"
                      >
                        <div class="check_label">成型</div>
                        <el-tag
                          v-for="(x, i) in item.formingItems"
                          :key="i"
                          effect="dark"
                          size="mini"
                          :color="x.produceColor"
                        >{{ x.processName }}</el-tag>
                      </el-checkbox>
                    </div>
                    <!-- 合版工单时显示 -->
                    <div
                      v-show="item.isUnion"
                      style="
                        width: 95%;
                        margin-right: 3px;
                        margin-top: 2px;
                        height: auto;
                      "
                    >
                      <el-collapse style="width: 100%">
                        <el-collapse-item>
                          <template slot="title">
                            <div
                              style="
                                display: flex;
                                align-items: center;
                                padding: 2px;
                                overflow-x: auto;
                                height: 25px;
                                white-space: nowrap;
                              "
                            >
                              <el-tag
                                v-for="(formingItems, i) in item.chids"
                                :key="i"
                                type="info"
                                size="mini"
                              >{{ formingItems.code }}</el-tag>
                            </div>
                          </template>
                          <div
                            v-for="(xx, idx) in item.chids"
                            :key="idx"
                            class="part_info_item"
                          >
                            <el-checkbox
                              v-model="xx.checked"
                              style="margin: 1px 0"
                              :disabled="xx.showChecked"
                              @change="formingCheckedChange(item, xx)"
                            >
                              <el-tag
                                v-for="(x, idx2) in xx.formingItems"
                                :key="idx2"
                                effect="dark"
                                size="mini"
                                :color="x.produceColor"
                              >{{ x.processName }}</el-tag>
                            </el-checkbox>
                          </div>
                        </el-collapse-item>
                      </el-collapse>
                    </div>
                  </div>
                </li>
              </template>
            </ul>
            <!-- 加急挂起原因浮框 -->
            <div
              v-show="reasonTooltip.show"
              class="reason-tooltip"
              :style="{ left: reasonTooltip.left, top: reasonTooltip.top }"
            >
              {{ reasonTooltip.reason }}
            </div>
            <el-pagination
              :pager-count="5"
              :current-page.sync="queryParams.current"
              :page-size.sync="queryParams.size"
              layout="prev, pager, next, jumper,sizes"
              :page-sizes="[11, 15, 20, 30]"
              :total="total"
              @current-change="pageChange"
              @size-change="handleSizeChange"
            />
          </div>
          <!-- 右键 -->
          <div v-show="listRightMenuVisible">
            <el-menu
              ref="listRightMenu"
              class="el-menu-vertical"
              active-text-color="#fff"
              text-color="#fff"
              @select="handleListRightSelect"
            >
              <el-menu-item
                v-show="!isUrgent"
                v-permission="['admin', 'plan:emerg']"
                index="1"
                class="menuItem"
              >
                <span slot="title">加急</span>
              </el-menu-item>
              <el-menu-item
                v-show="!isSuspend"
                v-permission="['admin', 'plan:emerg']"
                index="2"
                class="menuItem"
              >
                <span slot="title">挂起</span>
              </el-menu-item>
              <el-menu-item
                v-show="isUrgent"
                v-permission="['admin', 'plan:emerg']"
                index="3"
                class="menuItem"
              >
                <span slot="title">取消加急</span>
              </el-menu-item>
              <el-menu-item
                v-show="isSuspend"
                v-permission="['admin', 'plan:emerg']"
                index="4"
                class="menuItem"
              >
                <span slot="title">取消挂起</span>
              </el-menu-item>
              <el-menu-item
                v-permission="['admin', 'plan:finish']"
                index="5"
                class="menuItem"
              >
                <span slot="title">终止</span>
              </el-menu-item>
              <el-menu-item
                v-permission="['admin', 'plan:back']"
                index="6"
                class="menuItem"
              >
                <span slot="title">驳回</span>
              </el-menu-item>
            </el-menu>
          </div>
        </template>
        <!-- 右侧 -->
        <template slot="paneR">
          <!-- 干戈图 -->
          <div
            v-show="echartsShow"
            v-loading="ganttQuery.loading && !allLoading"
            element-loading-text="拼命加载中"
            element-loading-spinner="el-icon-loading"
            element-loading-background="rgba(0, 0, 0, 0.5)"
            class="right_con"
          >
            <!-- 面板开关 -->
            <button class="pane_btn" style="z-index: 999" @click="changePane">
              <svg-icon
                :icon-class="toggleStatus ? 'zuojiantou' : 'youjiantou'"
                class="pane_open"
              />
            </button>
            <!-- 日期选择 -->
            <div class="date_picker">
              <el-date-picker
                v-model="dateVal"
                size="mini"
                prefix-icon="null"
                :clearable="false"
                :editable="false"
                type="daterange"
                style="width: 210px"
                :picker-options="pickerOptions"
                @change="dateChange"
              />
            </div>
            <!-- 右键 -->
            <div v-show="rightMenuVisible" class="right-menu">
              <el-menu
                ref="rightMenu"
                class="el-menu-vertical"
                active-text-color="#fff"
                text-color="#fff"
                @select="handleRightSelect"
              >
                <el-menu-item v-show="!lockedFlag" index="1" class="menuItem">
                  <span slot="title">锁定</span>
                </el-menu-item>
                <el-menu-item v-show="lockedFlag" index="2" class="menuItem">
                  <span slot="title">解锁</span>
                </el-menu-item>
                <el-menu-item v-show="!lockedFlag" index="3" class="menuItem">
                  <span slot="title">整单锁定</span>
                </el-menu-item>
                <el-menu-item v-show="lockedFlag" index="4" class="menuItem">
                  <span slot="title">整单解锁</span>
                </el-menu-item>
                <el-menu-item
                  v-permission="['admin', 'plan:change']"
                  index="5"
                  class="menuItem"
                >
                  <span slot="title">更换机台</span>
                </el-menu-item>
                <el-menu-item
                  v-show="tabVal === 'sheetList'"
                  v-permission="['admin', 'plan:split']"
                  style="height: 40px; paddingleft: 0; paddingright: 0"
                  index="6"
                  class="menuItem"
                >
                  <div slot="title">
                    <div style="padding: 0; lineheight: 21px">任务拆分</div>
                    <div style="padding: 0; lineheight: 10px; fontsize: 10px">
                      (shift+点击选择任务)
                    </div>
                  </div>
                </el-menu-item>
                <!-- <el-menu-item
                  v-show="tabVal === 'sheetList'"
                  v-permission="['admin', 'plan:back']"
                  index="7"
                  style="height: 40px; paddingleft: 0; paddingright: 0"
                  class="menuItem"
                >
                  <div slot="title">
                    <div style="padding: 0; lineheight: 21px">任务驳回</div>
                    <div style="padding: 0; lineheight: 10px; fontsize: 10px">
                      (shift+点击选择任务)
                    </div>
                  </div>
                </el-menu-item> -->
                <el-menu-item
                  v-show="tabVal === 'sheetList'"
                  v-permission="['admin', 'plan:out']"
                  index="8"
                  class="menuItem"
                >
                  <span slot="title">任务外协</span>
                </el-menu-item>
                <el-menu-item
                  v-show="tabVal === 'sheetList'"
                  index="9"
                  class="menuItem"
                >
                  <span slot="title">整单显示</span>
                </el-menu-item>
              </el-menu>
            </div>
            <planChart
              ref="planCharts"
              :right-menu-visible="rightMenuVisible"
              :dynamic-flag.sync="dynamicFlag"
              :shift-down.sync="shiftDown"
              :shift-ids.sync="shiftIds"
              :no-more="ganttQuery.noMore"
              :loading="ganttQuery.loading"
              @changeWorkId="changeWorkId"
              @showmenu="showMenu"
              @queryPlanData="queryPlanData"
              @changeZoomLoading="ganttQuery.loading = false"
            />
          </div>
          <scheduleList v-if="!echartsShow" />
        </template>
      </split-pane>
    </div>
    <!-- 底部按钮 -->
    <footer>
      <div class="left_option">
        <el-button class="txt_btn" type="text" @click="refresh">刷新</el-button>
        <el-button
          v-show="tabVal === 'sheetList'"
          class="txt_btn"
          type="text"
          @click="allSelect"
        >全选</el-button>
        <!-- 排序 -->
        <el-select
          v-show="tabVal === 'sheetList'"
          v-model="sortVal"
          clearable
          class="sort-select"
          placeholder="排序"
          @change="sort"
        >
          <el-option
            v-for="item in sortList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <el-button
          v-show="tabVal === 'reply'"
          style="marginleft: 10px"
          class="btn_f_size"
          round
          type="info"
          @click="planOccupy"
        >排负荷({{ occupyNumber }})</el-button>
        <el-button
          v-permission="['admin', 'plan:sequence']"
          :loading="mainShunPai"
          class="red_btn"
          type="danger"
          :style="
            tabVal === 'sheetList' ? { marginLeft: 0 } : { marginLeft: '10px' }
          "
          round
          @click="discharge"
        >{{ tabVal === "sheetList" ? "顺排" : "顺排应答" }}
        </el-button>
        <div
          v-show="tabVal === 'reply'"
          id="none_bg_bor_sel"
          v-permission="['admin', 'plan:inverted']"
          class="inverte_plan flex_row"
        >
          <el-button
            type="danger"
            class="daoPaiBtn"
            @click="invertePlan('倒排')"
          >倒排</el-button>
          <el-button
            type="danger"
            class="daoPaiBtn shiCha"
            @click="invertePlan('试插')"
          >试插</el-button>
          <el-date-picker
            v-model="inverteTime"
            style="width: 180px"
            size="mini"
            type="datetime"
            placeholder="选择日期时间"
            value-format="yyyy-MM-dd HH:mm:ss"
            prefix-icon="null"
          />
        </div>
        <div
          v-show="tabVal === 'sheetList'"
          id="none_bg_bor_sel"
          v-permission="['admin', 'plan:inverted']"
          class="inverte_plan flex_row"
        >
          <el-button
            type="danger"
            class="daoPaiBtn"
            @click="mainPlayInvertePlan('倒排')"
          >倒排</el-button>
          <el-date-picker
            v-model="inverteTime"
            style="width: 180px"
            size="mini"
            type="datetime"
            placeholder="选择日期时间"
            value-format="yyyy-MM-dd HH:mm:ss"
            prefix-icon="null"
          />
        </div>
        <el-button
          class="btn_f_size"
          type="info"
          round
          @click="cancelCharge"
        >撤销</el-button>
        <el-button
          v-show="tabVal === 'sheetList'"
          v-permission="['admin', 'plan:issue']"
          class="btn_f_size"
          type="primary"
          round
          @click="savecharge"
        >下发</el-button>
        <el-button
          :loading="!paradoxState"
          class="btn_f_size"
          type="primary"
          round
          @click="setParadox"
        >计算悖论</el-button>
        <!-- <el-button
          class="btn_f_size"
          type="primary"
          round
          @click="showScheduleReport = true"
        >排程报告</el-button> -->
      </div>
      <div class="mid_desc">
        <div class="desc">
          <div class="color_block" style="background: #d2b42c" />
          <div class="color_desc">预排</div>
        </div>
        <div class="desc">
          <div class="color_block" style="background: #f53b57" />
          <div class="color_desc">延误</div>
        </div>
        <div class="desc">
          <div class="color_block" style="background: #05c46b" />
          <div class="color_desc">完成进度</div>
        </div>
        <div class="desc">
          <div class="color_block" style="background: #fa7f00" />
          <div class="color_desc">进行中</div>
        </div>
        <div class="desc">
          <div class="color_block" style="background: #7a7374" />
          <div class="color_desc">已完成</div>
        </div>
        <div class="desc">
          <div class="color_block" style="background: #4181ec" />
          <div class="color_desc">未开始</div>
        </div>
        <div class="desc">
          <div class="color_block" style="background: #01cbe3" />
          <div class="color_desc">交期应答</div>
        </div>
      </div>
    </footer>
    <!-- 任务拆分弹窗 -->
    <el-dialog
      append-to-body
      title="数量拆分"
      :visible.sync="dialogVisible"
      width="350px"
      top="30vh"
      :close-on-click-modal="false"
    >
      <el-form :inline="true" :model="numForm" label-width="100px">
        <el-form-item label="计划数">
          <el-input v-model="numForm.number" size="mini" readonly />
        </el-form-item>
        <el-form-item label="已排数">
          <el-input v-model="numForm.planedNumber" size="mini" readonly />
        </el-form-item>
        <el-form-item label="本次排程数">
          <el-input
            v-model="numForm.thisPlanNumber"
            type="number"
            size="mini"
            :max="numForm.number - numForm.planedNumber"
            :min="0"
            @blur="overMax1"
          />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="singlePlanPort">确 定</el-button>
      </span>
    </el-dialog>

    <!-- 右侧甘特图任务拆分弹窗 -->
    <el-dialog
      append-to-body
      title="任务拆分"
      :visible.sync="splitGanttVisible"
      width="60%"
      top="30vh"
      :close-on-click-modal="false"
    >
      <el-form
        ref="splitForm"
        class="split-form"
        :model="splitForm"
        :rules="splitRules"
        label-width="1px"
      >
        <el-table
          :data="splitForm.splitGanttData"
          :header-cell-style="{ 'text-align': 'center' }"
          :cell-style="{ 'text-align': 'center' }"
        >
          <el-table-column label="工单号" prop="workCode" />
          <el-table-column label="产品名" prop="prodName" />
          <el-table-column label="部件名" prop="partName" />
          <el-table-column label="工艺名" prop="processDesc" />
          <el-table-column label="任务数" prop="number" />
          <el-table-column label="拆分数量">
            <template slot-scope="scope">
              <el-form-item
                label=""
                style="margin: 0"
                :prop="'splitGanttData.' + scope.$index + '.splitNumber'"
                :rules="splitRules.splitNumber"
              >
                <el-input v-model.number="scope.row.splitNumber" />
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column label="剩余数量" prop="surplus" />
        </el-table>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="splitGanttVisible = false">取 消</el-button>
        <el-button type="primary" @click="planSplit">确 定</el-button>
      </span>
    </el-dialog>
    <!-- 右侧甘特图任务驳回弹窗 -->
    <!-- <el-dialog
      class="back-dialog"
      append-to-body
      title="任务驳回"
      :visible.sync="rejectGanttVisible"
      width="60%"
      top="120px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="rejectForm"
        class="reject-form"
        :model="rejectForm"
        :inline="true"
        :rules="rejectRules"
        label-width="100px"
      >
        <div class="reject-form-top">
          <el-form-item class="no-border" label="工单号" prop="workCode">
            <el-input v-model="rejectForm.workCode" readonly />
          </el-form-item>
          <el-form-item class="no-border" label="交货时间" prop="deliveryTime">
            <el-input v-model="rejectForm.deliveryTime" readonly />
          </el-form-item>
          <el-form-item class="no-border" label="成品名称" prop="prodName">
            <el-input v-model="rejectForm.prodName" readonly />
          </el-form-item>
          <el-form-item class="no-border" label="成品尺寸" prop="prodSpec">
            <el-input v-model="rejectForm.prodSpec" readonly />
          </el-form-item>
          <el-form-item class="no-border" label="生产数量" prop="prodNumber">
            <el-input v-model="rejectForm.prodNumber" readonly />
          </el-form-item>
          <el-form-item label="驳回数量" prop="backTotal">
            <el-input v-model.number="rejectForm.backTotal" />
          </el-form-item>
        </div>
        <el-table
          class="reject-form-table"
          :data="rejectForm.rejectGanttData"
          :header-cell-style="{ 'text-align': 'center' }"
          :cell-style="{ 'text-align': 'center' }"
          height="500px"
          @selection-change="handleRejectSelect"
        >
          <el-table-column
            v-if="rejectForm.showTableSelect"
            type="selection"
            :selectable="rejectSelectable"
          />
          <el-table-column label="部件名称" prop="partName" />
          <el-table-column label="工艺名称" prop="processDesc" />
          <el-table-column label="开始时间" prop="start" />
          <el-table-column label="结束时间" prop="end" />
          <el-table-column label="任务数">
            <template slot-scope="scope">
              <span>{{ scope.row.number ? scope.row.number : "----" }}</span>
            </template>
          </el-table-column>
          <el-table-column label="本次驳回">
            <template slot-scope="scope">
              <el-form-item
                label=""
                style="margin: 0"
                :prop="'rejectGanttData.' + scope.$index + '.splitNumber'"
              >
                <el-input v-model="scope.row.splitNumber" readonly />
              </el-form-item>
            </template>
          </el-table-column>
        </el-table>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button
          @click="
            rejectGanttVisible = false;
            rejectForm.showTableSelect = false;
          "
        >取 消</el-button>
        <el-button type="primary" @click="planReject">驳 回</el-button>
      </span>
    </el-dialog> -->

    <!-- 机台调度弹窗 -->
    <el-dialog
      append-to-body
      title="机台调度"
      :visible.sync="machDialogVisible"
      width="400px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="machForm"
        :inline="false"
        :model="machForm"
        :rules="machRules"
        label-width="100px"
      >
        <el-form-item label="工单号:">
          {{ machForm.workCode }}
        </el-form-item>
        <el-form-item label="部件:">
          {{ machForm.partName }}
        </el-form-item>
        <el-form-item label="工艺:">
          {{ machForm.processName }}
        </el-form-item>
        <el-form-item label="当前机台:">
          {{ machForm.machName }}
        </el-form-item>
        <el-form-item label="分配机台:" prop="newMachId">
          <el-select
            v-model="machForm.newMachId"
            size="mini"
            placeholder="请选择"
            style="width: 170px"
          >
            <el-option
              v-for="item in newMachineList"
              :key="item.machId"
              :label="item.machName"
              :value="item.machId"
            >
              <div class="change-mach-option">
                <div class="label">{{ item.machName }}</div>
                <div class="state">
                  {{ item.errorState ? item.errorState.join() : "" }}
                </div>
              </div>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="任务数:">
          {{ machForm.number }}
        </el-form-item>
        <el-form-item label="已完成:">
          {{ machForm.finishedNumber }}
        </el-form-item>
        <el-form-item label="本次调度:" prop="thisFinishNumber">
          <el-input
            v-model="machForm.thisFinishNumber"
            size="mini"
            type="number"
            style="width: 170px"
            :max="machForm.number - machForm.finishedNumber"
            min="1"
            @blur="overMax2"
          />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="machDialogVisible = false">取 消</el-button>
        <el-button
          type="primary"
          @click="changeMachine('machForm')"
        >确 定</el-button>
      </span>
    </el-dialog>

    <!-- 加急/挂起弹输入框窗 -->
    <el-dialog
      append-to-body
      title="请输入原因"
      :visible.sync="reasonDialogVisible"
      width="30%"
      top="30vh"
      :close-on-click-modal="false"
    >
      <el-input v-model="reason" type="textarea" placeholder="请输入原因" />
      <span slot="footer" class="dialog-footer">
        <el-button @click="reasonDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="option">确 定</el-button>
      </span>
    </el-dialog>
    <!-- 物料需求任务 -->
    <template v-if="isShowMt">
      <material-task :is-show-mt.sync="isShowMt" />
    </template>
    <!-- 外协需求任务 -->
    <template v-if="isShowOt">
      <out-task :is-show-ot.sync="isShowOt" />
    </template>
    <!-- 临时外协 -->
    <template v-if="showOutDetail">
      <out-detail
        :show-out-detail.sync="showOutDetail"
        :detailmainform="outDetail"
        :temporary="true"
        title="新增外协单"
        @refresh="query"
      />
    </template>
    <!-- 作业指导书 -->
    <sopDialog ref="sopDialog" :read-only="true" />
    <template v-if="showScheduleReport">
      <!-- 排程报告弹窗 -->
      <schedule-report :show-schedule-report.sync="showScheduleReport" />
    </template>
    <insertReport
      ref="insertReport"
      :report-show.sync="insertReportShow"
      :main-plan.sync="mainPlan"
      :table-data="insertReportTable"
      @savecharge="savecharge"
      @cancelCharge="cancelCharge"
    />
  </div>
</template>
<script>
// 弹出排程报告
import scheduleReport from '@/components/schedule/index.vue'
// 切换显示排程报告
import scheduleList from './model/schedule/index.vue'
// 插单报告
import insertReport from './model/insertReport.vue'
import planChart from '@/components/Echarts/Plan'
import { productDept } from '@/api/system/dept'
import planMethods from '@/api/production/plan'
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { LOAD_CHILDREN_OPTIONS } from '@riophae/vue-treeselect'
import { queryAll, getCraftData } from '@/api/base/line'
import { initData } from '@/api/data'
import splitPane from 'vue-splitpane'
import Logo from '@/assets/images/plan-logo.png'
import { formatDate } from '@/utils'
import { mapState } from 'vuex'
import { parseTime } from '@/utils/index'
import MaterialTask from '@/components/MaterialTask'
import OutTask from '@/components/OutTask'
import OutDetail from '@/components/OutDetail'
import loadChart from '@/components/Echarts/load.vue'
import sopDialog from '@/views/product/work/module/sopDialog'

const initGanttQuery = {
  current: 1,
  size: 30,
  loading: false,
  noMore: false
}

export default {
  name: 'Plan',
  components: {
    splitPane,
    Treeselect,
    planChart,
    MaterialTask,
    OutTask,
    OutDetail,
    sopDialog,
    scheduleReport,
    insertReport,
    scheduleList
  },
  filters: {
    parseTime,
    splitString(val) {
      if (val) {
        return val.substring(val.length - 12, val.length)
      } else {
        return ''
      }
    }
  },
  data() {
    const _that = this
    // 拆分校验
    const validSplitNumber = (rule, value, callback) => {
      const idx = rule.field.split('.')[1]
      if (isNaN(value)) {
        callback(new Error('请输入正整数'))
      } else if (Number(value) === 0) {
        callback(new Error('拆分数量不能为0'))
      } else {
        _that.splitForm.splitGanttData[idx].splitNumber = Number(value)
        if (
          _that.splitForm.splitGanttData[idx].splitNumber >=
          _that.splitForm.splitGanttData[idx].number
        ) {
          callback(new Error('拆分数量必须小于任务数'))
        } else {
          _that.splitForm.splitGanttData[idx].surplus =
            _that.splitForm.splitGanttData[idx].number -
            _that.splitForm.splitGanttData[idx].splitNumber
          callback()
        }
      }
    }
    // 驳回校验
    const validBackNumber = (rule, value, callback) => {
      if (isNaN(value)) {
        callback(new Error('请输入正整数'))
      } else if (Number(value) === 0) {
        callback(new Error('驳回数量不能为0'))
      } else {
        _that.rejectForm.backTotal = Number(value)
        if (_that.rejectForm.backTotal > _that.rejectForm.prodNumber) {
          callback(new Error('驳回数量不能大于生产数量'))
        } else {
          const persent =
            _that.rejectForm.backTotal / _that.rejectForm.prodNumber
          if (!_that.rejectForm.showTableSelect) {
            _that.rejectForm.rejectGanttData.forEach((item) => {
              item.splitNumber = Math.ceil(item.number * persent)
            })
          } else {
            if (_that.rejectForm.tableSelected.length > 0) {
              _that.rejectForm.tableSelected.forEach((item) => {
                item.splitNumber = Math.ceil(item.number * persent)
              })
            }
          }
          callback()
        }
      }
    }
    return {
      allLoading: false,
      loading: false,
      inverteTime: null,
      paradoxId: '',
      paradoxState: false,
      // 主计划顺排
      mainShunPai: false,
      numForm: {
        number: null,
        planedNumber: null,
        thisPlanNumber: null
      },
      machForm: {
        workCode: null
      },
      // 排序
      sortVal: '',
      sortList: [
        {
          label: '客户等级',
          value: 'sortByCustomerLv'
        },
        {
          label: '交货时间',
          value: 'sortByDeliverTime'
        },
        {
          label: '工单号',
          value: 'sortByCode'
        }
      ],
      reason: null,
      // 用于甘特图右键菜单是否锁定
      lockedFlag: false,
      // 甘特图右键时传递过来的任务相关数据--接口用
      taskParams: null,
      dialogVisible: false,
      reasonDialogVisible: false,
      // 加急挂起原因提示框
      reasonTooltip: {
        show: false,
        left: '',
        top: ''
      },
      rightMenuVisible: false,
      listRightMenuVisible: false,
      // 当前选择的右键菜单类型/序号
      key: null,
      // 当前右键点击的对象
      rightClickObj: null,
      // 列表右键选项是否加急
      isUrgent: false,
      // 列表右键选项是否挂起
      isSuspend: false,
      machDialogVisible: false,
      newMachineList: [],
      // 设备id数组
      machIds: [],
      // 勾选项数组
      checkList: [],
      time: null,
      week: null,
      nowDate: formatDate(new Date()),
      // 日期
      dateVal: [new Date(), new Date()],
      // 车间下拉
      depts: [],
      // 产线下拉
      lineData: [],
      // 工艺下拉
      craftData: [],
      // 左侧转圈圈
      leftLoading: false,
      // 左侧工单请求参数
      queryParams: {
        size: 11,
        current: 1,
        planStateEnum: 'NO',
        isBack: false,
        lineId: '',
        deptId: undefined,
        blurry: '',
        processId: ''
      },
      // 甘特图请求参数
      ganttQuery: {
        current: 1,
        size: 30,
        loading: false,
        noMore: false
      },
      // 数据总条数
      total: null,
      // 工单排产列表
      workSheetPlanList: [],
      headerLogo: Logo,
      // 顶部统计死数据
      headerData: [
        {
          title: '生产',
          val: 0,
          key: 'inProduction',
          show: true
        },
        {
          title: '正常',
          val: 0,
          key: 'normal',
          show: true
        },
        {
          title: '异常',
          val: 0,
          key: 'abnormal',
          show: true
        },
        {
          title: '逾期',
          val: 0,
          key: 'overdue',
          show: true
        },
        {
          title: '工单',
          val: 0,
          key: 'unfinished',
          show: true
        },
        {
          title: '今日',
          val: 0,
          key: 'today',
          show: true
        },
        {
          title: '明日',
          val: 0,
          key: 'tomorrow',
          show: true
        },
        {
          title: '3日后',
          val: 0,
          key: 'afterThreeDays',
          show: true
        }
      ],
      // 面板划分默认百分比
      defaultSplitVal: 35,
      // 左侧面板状态
      toggleStatus: true,
      searchContent: '',
      options: [],
      value: '',
      radio: '',
      machRules: {
        thisFinishNumber: [
          { required: true, message: '输入本次调度数！', trigger: 'blur' }
        ]
        // newMachId: [
        //   { required: true, message: '请选择要调度的机台！', trigger: 'change' }
        // ]
      },
      pickerOptions: {
        onPick: (time) => {
          // 当第一时间选中才设置禁用
          if (time.minDate && !time.maxDate) {
            this.timeOptionRange = time.minDate
          }
          if (time.maxDate) {
            this.timeOptionRange = null
          }
        },
        disabledDate: (time) => {
          const timeOptionRange = this.timeOptionRange
          const secondNum = 60 * 60 * 24 * 6 * 1000
          if (timeOptionRange) {
            return (
              time.getTime() > timeOptionRange.getTime() + secondNum ||
              time.getTime() < timeOptionRange.getTime() - secondNum
            )
          }
        }
      },
      dateVals: [
        formatDate(new Date()) + ' ' + '00:00:00',
        formatDate(new Date()) + ' ' + '23:59:59'
      ],
      // 鼠标悬浮时的workId
      currrentWorkId: '',
      dynamicFlag: false, // 所有用户的实时监控状态
      dynamicId: '', // 检测所有用户实时监控的定时器id
      monitoringId: '', // 当前页面的实时监控定时器id
      isSelectAll: false,
      // 显隐物料需求任务
      isShowMt: false,
      // 显隐物料需求任务
      isShowOt: false,
      // 右侧甘特图任务拆分-----------------------
      shiftDown: false,
      shiftIds: [],
      splitGanttVisible: false,
      splitForm: {
        splitGanttData: []
      },
      splitRules: {
        splitNumber: [
          {
            required: true,
            message: '拆分数量不能为空',
            trigger: 'blur'
          },
          {
            validator: validSplitNumber,
            trigger: 'blur'
          }
        ]
      },

      ganttData: [],
      // 右侧甘特图任务驳回-------------------------
      rejectGanttVisible: false,
      rejectForm: {
        workCode: '',
        deliveryTime: '',
        prodName: '',
        prodSpec: '',
        prodNumber: '',
        backTotal: '',
        rejectGanttData: [],
        showTableSelect: false,
        tableSelected: []
      },
      rejectRules: {
        backTotal: [
          {
            required: true,
            message: '驳回数量不能为空',
            trigger: 'blur'
          },
          {
            validator: validBackNumber,
            trigger: 'blur'
          }
        ]
      },
      // 右侧甘特图外协-----------
      outDetail: {},
      showOutDetail: false,
      // 顶部tab
      tabVal: 'sheetList',
      // 排负荷数量
      occupyNumber: 15,
      showTip: false,
      showScheduleReport: false,
      // 插单报告显隐
      insertReportShow: false,
      // 是否主计划
      mainPlan: false,
      // 插单报告表格数据
      insertReportTable: [],
      // 列表和干戈图切换
      echartsShow: true
    }
  },
  watch: {
    // 面板控制
    toggleStatus: {
      handler() {
        this.toggleStatus
          ? (this.defaultSplitVal = 35)
          : (this.defaultSplitVal = 0)
      }
    },
    dynamicFlag(val) {
      if (val) {
        this.openDynamic()
        clearInterval(this.monitoringId)
        this.monitoringId = setInterval(() => {
          this.queryPlanData(0)
        }, 10000)
      } else {
        this.closeDynamic()
      }
    },
    shiftDown(val) {
      if (val) {
        this.$refs.planCharts.handleHighlight(
          {
            seriesName: this.currrentWorkId + '甘特图'
          },
          (this.currrentWorkId = '')
        )
      }
    },
    shiftIds: {
      handler(val) {
        const arr = []
        if (val.length > 0) {
          val.forEach((id) => {
            this.ganttData.forEach((item) => {
              if (item.workPlanList) {
                const obj = item.workPlanList.find((it) => it.uuid === id)
                if (obj) {
                  arr.push(obj)
                }
              }
            })
          })
        }
        arr.forEach((item) => {
          item.surplus = item.number - item.splitNumber
        })
        this.splitForm.splitGanttData = arr
      },
      deep: true
    },
    // tab切换
    tabVal(val) {
      this.queryParams.current = 1
      if (val === 'reply') {
        this.occupy()
      }
      this.query()
    }
  },
  created() {
    this.timer = setInterval(() => {
      this.time = parseTime(new Date(), '{h}:{i}')
    }, 1000)
    this.week = '星期' + '日一二三四五六'.charAt(new Date().getDay())
    this.dynamic()
    this.dynamicId = setInterval(() => {
      this.dynamic()
    }, 5 * 60 * 1000)
  },
  mounted() {
    this.getRightTopBotton()
    this.query()
    this.getDepts()
    this.getParadoxstate()
    // vue多页面不能共享vuex里的数据
    if (JSON.parse(localStorage.getItem('showTip')) !== null) {
      this.showTip = JSON.parse(localStorage.getItem('showTip'))
    }
    window.addEventListener('storage', (e) => {
      if (e.key === 'showTip') {
        this.showTip = JSON.parse(e.newValue)
      }
    })
  },
  beforeDestroy() {
    clearInterval(this.timer)
    clearInterval(this.dynamicId)
    clearInterval(this.paradoxId)
  },
  methods: {
    async queryPlanData(type, startVal) {
      // 这里获取的是甘特图的任务 甘特图和左侧的排产并没有直接关系 参数type:0刷新，1懒加载，2请求当前页
      const url = '/mes/work-plan/machinePlan'
      this.dateVals.forEach((time, idx) => {
        this.dateVals[idx] = parseTime(time)
      })
      if (type === 0) this.ganttQuery.current = 1
      let current2 = ''
      if (type === 2 && this.ganttData.length > 0) {
        startVal >= 0 ? startVal : (startVal = 0) // 通过类目轴渲染的第一个项目的下标算出当前页
        current2 = Math.floor(startVal / (this.ganttQuery.size - 1)) + 1
      }
      const params = {
        deptId: this.queryParams.deptId,
        machPlanDate: this.dateVals,
        lineId: this.queryParams.lineId || undefined,
        processId: this.queryParams.processId || null,
        workGroup: this.queryParams.workGroup || undefined,
        current: current2 || this.ganttQuery.current,
        size:
          this.ganttQuery.current > current2
            ? this.ganttQuery.size * 2
            : this.ganttQuery.size
        // 因为有可能startval刚好在第一页和第二页的中间 如果ganttQuery.current等于current2 说明不需要多加一页的数据 如果大于current2 就要多加一页
      }

      this.ganttQuery.loading = true

      await initData(url, params).then((res) => {
        if (res.success) {
          if (type === 0 || type === 1) this.ganttQuery.current++ // 刷新和懒加载才递增

          if (this.ganttQuery.current > res.data.totalPages) {
            this.ganttQuery.noMore = true
          }

          // 每一次甘特图更新 删除shift选中的任务
          if (type === 0) this.shiftIds = []

          if (type === 0) {
            // 刷新
            this.ganttData = []
            this.ganttData = [...this.ganttData, ...res.data.content]
          } else if (type === 1) {
            // 懒加载
            this.ganttData = [...this.ganttData, ...res.data.content]
          } else {
            // 只请求当前页
            this.ganttData.forEach((item) => {
              res.data.content.forEach((it) => {
                if (it.id === item.id) Object.assign(item, it)
              })
            })
          }

          // 如果请求的数据中没有预排或倒排的 删除本地的
          let flagIsCache = true
          this.ganttData.forEach((item) => {
            if (
              item.workPlanList.length > 0 &&
              item.workPlanList.some((it) => it.isCache)
            ) {
              flagIsCache = false
            }
          })
          if (flagIsCache) {
            localStorage.removeItem('reply')
            localStorage.removeItem('sheetList')
          }
          this.ganttQuery.loading = false
          this.allLoading = false
          console.log(this.ganttData, 'this.ganttData,')
          this.$refs.planCharts.getPlanData(this.ganttData, type)
        } else {
          this.ganttQuery.loading = false
          this.allLoading = false
        }
      })
    },

    // 跳转全景
    toFullView(id) {
      const text = this.$router.resolve({
        path: '/fullview',
        query: {
          id
        }
      })
      // 打开一个新的页面
      window.open(text.href, '_blank')
    },

    // 获取右上角一排按钮的信息
    async getRightTopBotton() {
      const res = await planMethods.rightTopWorkSchTitle()
      if (res.success) {
        const { content } = res.data
        this.headerData.forEach((item) => {
          if (Object.keys(content).some((key) => item.key === key)) {
            item.val = content[item.key]
          }
        })
      }
    },
    // 交期倒排
    // 只有交期应答有倒排倒排  读取缓存的工单顺排排数组，如果已顺排的，则不能倒排。相反，已倒排的不能顺排。倒排只能一个工单
    invertePlan(type) {
      if (this.checkList.length > 1) {
        this.$message.warning(`只能选择一个工单进行${type}！`)
        return
      }
      if (this.checkList.length === 0) {
        this.$message.warning(`请选择${type}工单！`)
        return
      }
      this.machIds = this.ganttData.map((item) => item.machId)
      // 后台只需要勾选了 提交前过滤工单中没有勾选的部件以及成型
      const arr = JSON.parse(JSON.stringify(this.checkList))
      const list = arr.map((item) => {
        item.parts = item.parts.filter((ele) => ele.partsChecked)
        if (!item.formingsChecked) item.formings = []
        return item
      })
      const params = {
        end: this.inverteTime
          ? this.inverteTime
          : list[0]
            ? list[0].deliveryTime
            : '',
        machIds: this.machIds,
        lineId: this.queryParams.lineId || null,
        processId: this.queryParams.processId || null,
        workSchs: list,
        interfereOld: type === '试插'
      }
      this.allLoading = true
      this.loading = true
      planMethods.planReplyDesc(params).then((res) => {
        if (res.success) {
          if (!res.data.result) {
            const hint = res.data.list.map((item) => {
              return `<p>${item.result}:${item.machName || ''}-${
                item.processName
              } ${item.description} ${item.start}</p>`
            })
              .join('')
            this.$alert(hint, '提示', {
              confirmButtonText: '知道了',
              dangerouslyUseHTMLString: true,
              customClass: 'msgBox'
            })
            this.allLoading = false
            this.loading = false
          } else {
            this.mainPlan = false
            this.insertReportShow = true
            this.insertReportTable = res.data.list
            // 倒排成功 更新本地的数据
            this.refreshLocal(this.tabVal, 'inverted')
            // 甘特图左上角时间根据倒排选择的时间变化
            if (!this.inverteTime) this.inverteTime = list[0].deliveryTime
            const inverteTimeCopy = new Date(this.inverteTime).getTime()
            // 如果倒排的时候没选择时间 那么以数据的交期时间作为甘特图终点时间 交期往前推三天为甘特图的开始时间
            this.dateVal = [
              new Date(inverteTimeCopy - 3 * 24 * 60 * 60 * 1000),
              new Date(inverteTimeCopy)
            ]
            this.dateChange(this.dateVal, 1)
            this.query()
            this.allLoading = false
            this.loading = false
          }
        } else {
          this.allLoading = false
          this.loading = false
        }
      })
    },
    // 主计划倒排
    mainPlayInvertePlan(type) {
      if (this.checkList.length > 1) {
        this.$message.warning(`只能选择一个工单进行${type}！`)
        return
      }
      if (this.checkList.length === 0) {
        this.$message.warning(`请选择${type}工单！`)
        return
      }
      // this.machIds = this.ganttData.map(item => item.machId)
      // 后台只需要勾选了 提交前过滤工单中没有勾选的部件以及成型
      const arr = JSON.parse(JSON.stringify(this.checkList))
      const list = arr.map((item) => {
        item.parts = item.parts.filter((ele) => ele.partsChecked)
        if (!item.formingsChecked) item.formings = []
        return item
      })
      const params = {
        end: this.inverteTime
          ? this.inverteTime
          : list[0]
            ? list[0].deliveryTime
            : '',
        // machIds: this.machIds,
        lineId: this.queryParams.lineId || null,
        processId: this.queryParams.processId || null,
        workSchs: list
      }
      this.allLoading = true
      this.loading = true
      planMethods.mainPlayPlanReplyDesc(params).then((res) => {
        if (res.success) {
          // 倒排失败
          console.log(res.data.list, !res.data.result)
          if (!res.data.result) {
            const hint = res.data.list.map((item) => {
              return `<p>${item.result}:${item.machName || ''}-${
                item.processName
              } ${item.description} ${item.start}</p>`
            })
              .join('')
            this.$alert(hint, '提示', {
              confirmButtonText: '知道了',
              dangerouslyUseHTMLString: true,
              customClass: 'msgBox'
            })
            this.allLoading = false
            this.loading = false
          } else {
            this.mainPlan = true
            this.insertReportShow = true
            this.insertReportTable = res.data.list
            // 倒排成功 更新本地的数据
            this.refreshLocal(this.tabVal, 'inverted')
            // 甘特图左上角时间根据倒排选择的时间变化
            if (!this.inverteTime) this.inverteTime = list[0].deliveryTime
            const inverteTimeCopy = new Date(this.inverteTime).getTime()
            // 如果倒排的时候没选择时间 那么以数据的交期时间作为甘特图终点时间 交期往前推三天为甘特图的开始时间
            this.dateVal = [
              new Date(inverteTimeCopy - 3 * 24 * 60 * 60 * 1000),
              new Date(inverteTimeCopy)
            ]
            this.dateChange(this.dateVal, 1)
            this.query()
            this.allLoading = false
            this.loading = false
          }
        } else {
          this.allLoading = false
          this.loading = false
        }
      })
    },
    // 排序
    sort(val) {
      Object.keys(this.queryParams).forEach((key) => {
        if (key.includes('sortBy')) {
          delete this.queryParams[key]
        }
      })
      this.queryParams[val] = true
      this.getListData()
    },

    listRightMenu(e, item) {
      this.rightClickObj = item
      item.emergState === 'URGENT'
        ? (this.isUrgent = true)
        : (this.isUrgent = false)
      item.emergState === 'STOP'
        ? (this.isSuspend = true)
        : (this.isSuspend = false)
      const menu = this.$refs.listRightMenu.$el
      this.sheetTabCheck(item)
      this.listRightMenuVisible = true
      menu.style.left = e.x + 'px'
      menu.style.top = e.y - 80 + 'px'
      menu.style.position = 'absolute'
      menu.style.width = 120 + 'px'
      menu.style.zIndex = '999999999'
      document.onclick = () => {
        this.listRightMenuVisible = false
      }
    },

    // 列表右键菜单选择
    handleListRightSelect(key) {
      key === '1' || key === '2'
        ? this.showReasonDialog(key)
        : key === '3' || key === '4'
          ? this.cancelOption(key)
          : key === '5'
            ? this.termination()
            : key === '6'
              ? this.workBack()
              : ''
    },

    // 终止
    termination() {
      this.$confirm('确认终止?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          planMethods.end({ workId: this.rightClickObj.workId }).then((res) => {
            if (res.success) {
              Object.assign(this.ganttQuery, initGanttQuery)
              this.queryPlanData(0)
              this.$message({
                type: 'success',
                message: '该任务已终止!'
              })
            }
          })
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消'
          })
        })
    },

    showReasonDialog(key) {
      this.key = key
      this.reasonDialogVisible = true
    },

    // 加急/挂起
    option() {
      const obj = {
        workId: this.rightClickObj.workId,
        reason: this.reason,
        emergEnum: 'NORMAL'
      }
      let tipmsg = ''
      this.key === '1'
        ? ((obj.emergEnum = 'URGENT'), (tipmsg = '快马加鞭'))
        : this.key === '2'
          ? ((obj.emergEnum = 'STOP'), (tipmsg = '挂起'))
          : ''
      planMethods.option(obj).then((res) => {
        if (res.success) {
          this.key === '1'
            ? (this.rightClickObj.emergState = 'URGENT')
            : this.key === '2'
              ? (this.rightClickObj.emergState = 'STOP')
              : ''
          this.query()
          this.$message.success('已' + tipmsg + '！')
          this.reason = null
          this.reasonDialogVisible = false
        }
      })
    },

    // 取消加急/挂起
    cancelOption(key) {
      planMethods
        .cancelOption({
          workId: this.rightClickObj.workId
        })
        .then((res) => {
          if (res.success) {
            this.rightClickObj.emergState = 'NORMAL'
            this.query()
            this.$message.success('已取消！')
          }
        })
    },
    // 工单驳回
    workBack() {
      // 已全部排入工单和部分排入工单的驳回是不同的
      if (this.rightClickObj.planState === 'OK') {
        this.$confirm('确认驳回?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
          .then(async() => {
            this.allLoading = true
            const res = await planMethods.getWorkPlan(
              this.rightClickObj.workId
            )
            if (res.success) {
              this.rejectForm.workCode = this.rightClickObj.code
              this.rejectForm.deliveryTime = this.rightClickObj.deliveryTime
              this.rejectForm.prodName = this.rightClickObj.prodName
              this.rejectForm.prodSpec = this.rightClickObj.prodSpec
              this.rejectForm.prodNumber = this.rightClickObj.prodNumber
              this.rejectForm.backTotal = ''
              this.rejectForm.rejectGanttData = res.data.content
              this.rejectGanttVisible = true
              this.rejectForm.showTableSelect = true
            }
            this.allLoading = false
          })
          .catch(() => {})
      } else {
        this.$confirm('确认驳回?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
          .then(async() => {
            const res = await planMethods.workBack(this.rightClickObj.workId)
            if (res.success) {
              this.$message({
                message: '驳回成功',
                type: 'success',
                duration: 1500
              })
              this.query()
            }
            this.allLoading = false
          })
          .catch(() => {})
      }
    },

    // 甘特图右键菜单选择
    async handleRightSelect(key) {
      if (key === '1') this.taskLock()
      if (key === '2') this.taskUnLock()
      if (key === '3') this.wholeListLock()
      if (key === '4') this.wholeListUnlock()
      if (key === '5') this.changeMachineDiglog()
      if (key === '6') {
        if (this.shiftIds.length === 0) {
          this.$message({
            message: '请选择要拆分的任务',
            type: 'warning',
            duration: 1500
          })
        } else {
          const res = await planMethods.parseWorkPlans(
            this.splitForm.splitGanttData
          )
          if (res.success) {
            this.splitForm.splitGanttData = res.data.content
          }
          this.splitGanttVisible = true
        }
      }
      if (key === '7') {
        if (this.shiftIds.length === 0) {
          this.$message({
            message: '请选择要驳回的任务',
            type: 'warning',
            duration: 1500
          })
          return
        }
        // 通过任务的uuid 筛选出哪些任务被选中
        const arr = []
        this.shiftIds.forEach((id) => {
          const obj = this.$refs.planCharts.gantaDataCopy.find(
            (item) => item.uuid === id
          )
          if (obj) arr.push(obj)
        })
        // 通过选中的任务筛选出工单id 如果大于一个则不允许驳回操作
        let workIds = []
        arr.forEach((item) => workIds.push(item.workCode))
        workIds = [...new Set(workIds)]
        if (workIds.length > 1) {
          this.$message({
            message: '只能对单张工单的任务进行驳回',
            type: 'error',
            duration: 1500
          })
        } else {
          const res = await planMethods.parseWorkPlans(arr)
          if (res.success) {
            const { content } = res.data
            this.rejectForm.rejectGanttData = content
            this.rejectForm.showTableSelect = false
            this.rejectForm.workCode = content[0].workCode
            this.rejectForm.deliveryTime = content[0].deliveryTime
            this.rejectForm.prodName = content[0].prodName
            this.rejectForm.prodSpec = content[0].prodSpec
            this.rejectForm.prodNumber = content[0].prodNumber
          }
          this.rejectGanttVisible = true
        }
      }
      if (key === '8') this.planOut()

      if (key === '9') {
        // 查看工序排产
        this.allLoading = true
        const res = await planMethods.queryWorkGante(this.taskParams.workId)
        if (res.success) {
          this.allLoading = false
          if (res.data.content.length === 0) {
            this.$message.info('当前工单无排产！')
            return
          }
          this.$layer.iframe({
            content: {
              content: loadChart, // 传递的组件对象
              parent: this, // 当前的vue对象
              data: {
                postData: {
                  data: res.data.content,
                  ganteFlag: true,
                  dateVal: [res.data.content[0].min, res.data.content[0].max]
                }
              } // props
            },
            shadeClose: true, // 点击遮罩是否关闭
            maxmin: true, // 开启最大化最小化
            minBtnOnly: true,
            shade: true,
            area: ['1200px', '780px'],
            title: '整单显示'
          })
        }
      }
    },

    // 锁定任务
    taskLock() {
      planMethods.lock(this.taskParams).then((res) => {
        if (res.success) {
          Object.assign(this.ganttQuery, initGanttQuery)
          this.queryPlanData(0)
        }
      })
    },

    // 解锁任务
    taskUnLock() {
      planMethods.unlock(this.taskParams).then((res) => {
        if (res.success) {
          Object.assign(this.ganttQuery, initGanttQuery)
          this.queryPlanData(0)
        }
      })
    },

    // 整单锁定
    async wholeListLock() {
      const res = await planMethods.wholeListLock(this.taskParams)
      if (res.success) {
        Object.assign(this.ganttQuery, initGanttQuery)
        this.queryPlanData(0)
      }
    },

    // 整单解锁
    async wholeListUnlock() {
      const res = await planMethods.wholeListUnlock(this.taskParams)
      if (res.success) {
        Object.assign(this.ganttQuery, initGanttQuery)
        this.queryPlanData(0)
      }
    },

    // 打开更换机台弹窗
    changeMachineDiglog() {
      this.machDialogVisible = true
      this.queryTask()
    },

    // 更换机台
    changeMachine(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          const params = {
            group: this.machForm.groupType,
            newMachId: this.machForm.newMachId,
            number: this.machForm.thisFinishNumber,
            planId: this.machForm.id,
            uuid: this.machForm.uuid,
            isCache: this.machForm.isCache,
            machIds: this.machIds
          }

          planMethods.changeMachine(params).then((res) => {
            if (res.success) {
              Object.assign(this.ganttQuery, initGanttQuery)
              this.queryPlanData(0)
              this.machDialogVisible = false
            }
          })
        } else {
          console.log('error submit!!')
          return false
        }
      })
    },

    // 查询任务
    queryTask() {
      planMethods.queryTask(this.taskParams).then((res) => {
        if (res.success) {
          this.machForm = res.data.content
          if (this.machForm.number && this.machForm.finishedNumber >= 0) {
            this.machForm.thisFinishNumber =
              this.machForm.number - this.machForm.finishedNumber
          }
        }
      })
    },

    // 甘特图右键菜单显示控制
    showMenu(showFlag, params) {
      if (params) {
        this.lockedFlag = params.lockFlag
        this.taskParams = params
        if (this.taskParams.isCache) {
          this.taskParams.id = this.taskParams.uuid
        }
        this.newMachineList = params.machineList
      } else {
        this.lockedFlag = false
        this.taskParams = {}
      }
      this.rightMenuVisible = showFlag
    },

    // 刷新
    refresh() {
      this.allLoading = true
      this.getListData()
      this.getRightTopBotton()
      setTimeout(() => {
        this.allLoading = false
      }, 500)
    },

    // 计算列表显示条数
    calcListPageSize(itemH) {
      const h = window.innerHeight - 230
      const size = Math.floor(h / itemH) - 1
      this.queryParams.size = size
    },

    // 全选
    allSelect() {
      this.isSelectAll = !this.isSelectAll
      this.checkList = [...this.workSheetPlanList]
      this.checkList = this.checkList.filter(
        (item) => !item.inverted && !item.walkthrough
      )
      this.checkList.forEach((item) => {
        item.isCheck = this.isSelectAll
        item.formingsChecked = this.isSelectAll
        if (item.parts) {
          item.parts.forEach((ele) => {
            if (!ele.inverted && !ele.walkthrough) {
              ele.partsChecked = this.isSelectAll
              ele.showChecked = this.isSelectAll
            }
          })
        }

        this.handleLocalStorage(this.isSelectAll, this.tabVal, item)
      })
      if (!this.isSelectAll) {
        this.checkList = []
      }
    },

    // 输入超过最大值退回
    overMax1() {
      if (
        this.numForm.thisPlanNumber >
        this.numForm.number - this.numForm.planedNumber
      ) {
        this.numForm.thisPlanNumber =
          this.numForm.number - this.numForm.planedNumber
      }
    },
    overMax2() {
      if (
        this.machForm.thisFinishNumber >
        this.machForm.number - this.machForm.finishedNumber
      ) {
        this.machForm.thisFinishNumber =
          this.machForm.number - this.machForm.finishedNumber
      }
    },

    /*
      1.isCheck:工单勾选标记
      2.partsChecked:部件勾选标记
      3.showChecked:部件勾选回显标记
      4.formingsChecked:成型勾选标记
      5.showFormingsChecked:成型勾选回显标记
    */
    //  处理本地单个工单勾选的存取
    handleLocalStorage(flag, name, data) {
      let arr = JSON.parse(localStorage.getItem(name))
      if (arr) {
        const idx = arr.findIndex((ele) => ele.id === data.id)
        if (flag) {
          if (idx === -1) {
            arr.push(data)
          } else {
            arr.splice(idx, 1, data)
          }
        } else {
          if (idx !== -1) arr.splice(idx, 1)
        }
      } else {
        if (flag) arr = [data]
      }
      localStorage.setItem(name, JSON.stringify(arr))
    },
    // 倒排或预排后更新本地的数据
    refreshLocal(key, type) {
      const arr = localStorage.getItem(key)
      // 工单
      if (arr) {
        const sheetList = JSON.parse(arr)
        this.checkList.forEach((item) => {
          if (item.formingsChecked) {
            item[type] = true
            item.parts.forEach((it) => {
              it[type] = true
            })
          } else {
            item.parts.forEach((it) => {
              if (it.partsChecked) it[type] = true
            })
          }

          sheetList.forEach((it) => {
            if (it.id === item.id) {
              Object.assign(it, item)
            }
          })
          if (sheetList.findIndex((it) => item.id === it.id) === -1) {
            sheetList.push(item)
          }
        })
        localStorage.setItem(key, JSON.stringify(sheetList))
      } else {
        this.checkList.forEach((item) => {
          if (item.formingsChecked) {
            item[type] = true
            item.parts.forEach((it) => {
              it.showChecked = true
              it[type] = true
            })
          } else {
            item.parts.forEach((it) => {
              if (it.partsChecked) it[type] = true
            })
          }
        })
        localStorage.setItem(key, JSON.stringify(this.checkList))
      }
    },
    // 部件勾选则选中当前工单
    partsCheckedChange(flag, item) {
      if (!item.isUnion) {
        // 普通工单
        if (flag) {
          // 勾选了 加入列表
          item.isCheck = true
          const idx = this.checkList.findIndex((e) => e.id === item.id)
          if (idx === -1) this.checkList.push(item)
          this.handleLocalStorage(true, this.tabVal, item)
        } else {
          // 没勾选 判断所有的是否都没勾选 都没勾选的话就从选中列表中删除
          let res = false
          res = item.parts
            .filter((e) => !e.inverted && !e.walkthrough)
            .every((e) => !e.partsChecked)
          if (res && !item.formingsChecked) {
            item.isCheck = false
            this.checkList = this.checkList.filter((e) => e.id !== item.id)
            this.handleLocalStorage(false, this.tabVal, item)
          }
        }
      } else {
        // 合版工单
        item.isCheck = flag
        item.chids.forEach((xx) => {
          xx.checked = flag
        })
        item.parts.forEach((ele) => {
          ele.partsChecked = flag
        })
        this.handleLocalStorage(flag, this.tabVal, item)
      }
    },
    // 成型勾选
    formingCheckedChange(item) {
      if (!item.isUnion) {
        // 普通工单
        item.isCheck = item.formingsChecked
        item.parts.forEach((ele) => {
          if (!ele.walkthrough && !ele.inverted) {
            ele.partsChecked = item.formingsChecked
            ele.showChecked = item.formingsChecked
          }
        })
        this.handleLocalStorage(item.formingsChecked, this.tabVal, item)
        if (item.formingsChecked) {
          const idx = this.checkList.findIndex((it) => item.id === it.id)
          if (idx === -1) {
            this.checkList.push(item)
          }
        } else {
          this.checkList = this.checkList.filter((ele) => ele.id !== item.id)
        }
      } else {
        // 合版工单
        item.isCheck = !item.isCheck
        item.chids.forEach((xx) => {
          xx.checked = item.isCheck
        })
        item.parts.forEach((ele) => {
          ele.partsChecked = item.isCheck
        })
        this.handleLocalStorage(item.isCheck, this.tabVal, item)
        if (item.isCheck) {
          const idx = this.checkList.findIndex((it) => item.id === it.id)
          if (idx === -1) {
            this.checkList.push(item)
          }
        } else {
          this.checkList = this.checkList.filter((ele) => ele.id !== item.id)
        }
      }
    },
    // 工单单击选择
    sheetTabCheck(item) {
      // 全部工艺已顺排或倒排但是未保存的禁止点击
      if (item.inverted || item.walkthrough) return
      if (item.planState === 'OK') {
        return
      } else {
        if (!item.isUnion) {
          // 普通工单
          // 整个工单勾选
          item.isCheck = !item.isCheck
          // 成型勾选
          item.formingsChecked = item.isCheck
          // 工单部件勾选
          item.parts.forEach((ele) => {
            if (!ele.inverted && !ele.walkthrough) {
              ele.partsChecked = item.isCheck
              ele.showChecked = item.isCheck
            }
          })
        } else {
          // 合版工单
          item.isCheck = !item.isCheck
          item.chids.forEach((xx) => {
            xx.checked = item.isCheck
          })
          item.parts.forEach((ele) => {
            ele.partsChecked = item.isCheck
          })
        }

        item.isCheck
          ? this.checkList.push(item)
          : (this.checkList = this.checkList.filter(
            (ele) => ele.id !== item.id
          ))
        this.handleLocalStorage(item.isCheck, this.tabVal, item)
      }
    },
    // 撤销
    cancelCharge() {
      planMethods.cancelPlan().then((res) => {
        if (res.success) {
          this.insertReportShow = false
          this.$message.success('已撤销！')
          this.query()
          if (this.tabVal === 'reply') this.occupy()
          localStorage.removeItem('sheetList')
          localStorage.removeItem('reply')
        }
      })
    },

    // 下发
    savecharge() {
      planMethods
        .checkBeforeMach()
        .then((res) => {
          this.allLoading = true
          planMethods.savePlan().then((res) => {
            if (res.success) {
              this.$message.success('保存成功！')
              this.query()
              this.allLoading = false
              this.isSelectAll = false
              this.insertReportShow = false
            } else {
              this.allLoading = false
            }
          })
        })
        .catch((err) => {
          console.log(err)
        })
    },

    // 点击顺排
    discharge() {
      if (this.checkList.length === 0) {
        return this.$message({
          message: '请选择工单',
          type: 'warning',
          duration: 1000
        })
      }
      this.machIds = this.ganttData.map((item) => item.machId)

      // 工单排产的情况：提交前过滤工单中没有勾选的部件以及成型
      let arr = []
      arr = JSON.parse(JSON.stringify(this.checkList))
      const list = arr.map((item) => {
        item.parts = item.parts.filter((ele) => {
          return ele.partsChecked === true && !ele.walkthrough && !ele.inverted
        })
        if (!item.formingsChecked) item.formings = []
        return item
      })
      const params = {
        lineId: this.queryParams.lineId || undefined,
        workSchs: list
      }
      this.sheetPlanPort(params)
    },

    // 工单顺排
    async sheetPlanPort(params) {
      this.mainShunPai = true
      this.allLoading = true
      // 根据tab的值判定是工单顺排还是应答顺排
      let res = ''
      if (this.tabVal === 'reply') {
        res = await planMethods.planReply(params)
      } else {
        res = await planMethods.sheetPlan(params)
      }
      if (res.success) {
        if (this.tabVal === 'reply') {
          this.$alert(`${res.data.content}`, '提示：', {
            confirmButtonText: '确定',
            callback: (action) => {}
          })
        }
        // 顺排成功的保存到本地
        this.refreshLocal(this.tabVal, 'walkthrough')
        this.query()
        this.allLoading = false
        this.mainShunPai = false
      } else {
        this.allLoading = false
        this.mainShunPai = false
      }
    },

    // 工序预单排接口
    singlePlanPort() {
      this.machIds = this.ganttData.map((item) => item.machId)
      const params = {
        machIds: this.machIds,
        processSchDtos: this.checkList
      }
      planMethods.singlePlan(params).then((res) => {
        if (res.success) {
          this.refreshLocal(this.tabVal, 'walkthrough')
          this.query()
          this.dialogVisible = false
        }
      })
    },

    // 日期变更
    dateChange(e, mark) {
      Object.assign(this.ganttQuery, initGanttQuery)
      if (mark) {
        this.dateVals = e
        this.$refs.planCharts.getCurrentDate(e)
      } else {
        const list = e.map((ele) => {
          return formatDate(ele)
        })
        list[0] = list[0] + ' ' + '00:00:00'
        list[1] = list[1] + ' ' + '23:59:59'
        this.dateVals = list
        this.$refs.planCharts.getCurrentDate(list)
      }
      this.queryPlanData(0)
    },

    // 获取产线下拉
    getLine() {
      queryAll().then((res) => {
        if (res.success) {
          this.lineData = res.data.content
        }
      })
    },

    getDepts() {
      productDept().then((res) => {
        this.depts = res.data.content.content.filter((item) => item.enabled)
      })
    },
    // 产线下拉框改变事件
    lineIdChange(val) {
      this.queryParams.processId = null
      if (val) {
        getCraftData(val).then((res) => {
          if (res.success) {
            this.craftData = res.data.content.lineProcessList
          }
        })
      } else {
        this.craftData = []
      }
      this.query()
    },
    query(val) {
      // 这里获取的是左边排产的数据 和甘特图没有直接关系
      // 每次查询清空已选择项
      this.checkList = []
      // 首先获取设备数量
      this.$refs.planCharts.getMachNum(this.queryParams.workGroup)
      // 向右传递产线id、传递大类,更新图表
      Object.assign(this.ganttQuery, initGanttQuery)
      this.queryPlanData(0)
      this.getListData()
    },

    // 查询列表
    async getListData() {
      let url = ''
      const params = {}
      Object.keys(this.queryParams).forEach((key) => {
        if (this.queryParams[key]) {
          params[key] = this.queryParams[key]
        }
      })

      if (this.tabVal === 'reply') {
        url = '/mes/work-plan/workReply'
        delete params.isBack
        delete params.planStateEnum
      } else {
        url = '/mes/work-plan/workSc'
      }

      this.leftLoading = true
      const res = await initData(url, params)
      if (res.success) {
        res.data.content.forEach((item) => {
          if (!item.isUnion) {
            // 普通工单
            this.$set(item, 'isCheck', false)
            this.$set(item, 'inverted', false)
            this.$set(item, 'walkthrough', false)
            if (item.planState === 'OK') {
              // 已全部排入的情况
              this.$set(item, 'showFormingsChecked', true)
              this.$set(item, 'formingsChecked', true)
              if (item.parts) {
                item.parts.forEach((ele) => {
                  this.$set(ele, 'showChecked', true)
                  this.$set(ele, 'partsChecked', true)
                  this.$set(ele, 'inverted', true)
                  this.$set(ele, 'walkthrough', true)
                })
              }
            } else {
              // 未全部排入的情况
              this.$set(item, 'showFormingsChecked', false)
              this.$set(item, 'formingsChecked', false)
              if (item.parts) {
                item.parts.forEach((ele) => {
                  if (ele.planState === 'OK') {
                    this.$set(ele, 'showChecked', true)
                    this.$set(ele, 'partsChecked', true)
                    this.$set(ele, 'inverted', true)
                    this.$set(ele, 'walkthrough', true)
                  } else {
                    this.$set(ele, 'showChecked', false)
                    this.$set(ele, 'partsChecked', false)
                    this.$set(ele, 'inverted', false)
                    this.$set(ele, 'walkthrough', false)
                  }
                })
              }
            }
          } else {
            // 合版工单
            this.$set(item, 'isCheck', false)
            item.chids.forEach((xx) => {
              this.$set(xx, 'checked', false)
              this.$set(xx, 'showChecked', false)
            })
          }
        })
        this.workSheetPlanList = res.data.content
        if (this.workSheetPlanList.length > 0) {
          // 判断本地是否有勾选的 如果有就遍历 赋值回显
          let arr = []
          arr = JSON.parse(localStorage.getItem(this.tabVal))
          if (arr) {
            arr.forEach((item) => {
              this.workSheetPlanList.forEach((ele) => {
                if (ele.id === item.id) {
                  if (!this.checkList.find((it) => it.id === item.id)) {
                    this.checkList.push(item)
                  }
                  Object.keys(ele).forEach((key) => {
                    if (key !== 'emergState') ele[key] = item[key]
                  })
                }
              })
            })
          }
        }
        this.total = res.data.totalElements
      }
      this.leftLoading = false
    },

    // 面板开关
    changePane() {
      this.toggleStatus = !this.toggleStatus
      setTimeout(() => {
        this.$nextTick(() => {
          this.$refs.planCharts.__resizeHandler()
        })
      }, 500)
    },

    pageChange(val) {
      this.queryParams.current = val
      this.getListData()
    },

    handleSizeChange(val) {
      this.queryParams.size = val
      this.getListData()
    },
    // 鼠标移入 右侧所属甘特图高亮
    handleMouseEnter(item) {
      if (this.shiftDown) return
      this.currrentWorkId = item.workId
      this.$refs.planCharts.handleHighlight(
        {
          seriesName: item.workId + '甘特图'
        },
        true
      )
    },
    // 鼠标移出 右侧所属甘特图取消高亮
    handlMouseLeave(item) {
      if (this.shiftDown) return
      this.currrentWorkId = ''
      this.$refs.planCharts.handleHighlight({
        seriesName: item.workId + '甘特图'
      })
    },
    // 显示加急挂起原因
    handleShowReason(e, item) {
      // 判断是否加急或挂起
      if (item.emergRemark && this.reasonTooltip.show === false) {
        this.reasonTooltip.left = e.x + 'px'
        this.reasonTooltip.top = e.y + 'px'
        this.reasonTooltip.show = true
        this.reasonTooltip.reason = item.emergRemark
      }
    },
    // 甘特图高亮的工单id对应左侧的工单
    changeWorkId(workId) {
      this.currrentWorkId = workId
    },
    // 查询其他用户是否开启了实时监控 所有登录的用户共享这个状态
    async dynamic() {
      const res = await planMethods.dynamic()
      if (res.success) this.dynamicFlag = res.data.content
    },
    // 通知后台开启实时监控
    async openDynamic() {
      const res = await planMethods.openDynamic()
      if (res.success) {
        this.$message({
          message: '实时监控已开启！',
          type: 'success',
          duration: 2000
        })
      }
    },
    // 通知后台关闭实时监控
    async closeDynamic() {
      const res = await planMethods.closeDynamic()
      if (res.success) {
        this.$message({
          message: '实时监控已关闭',
          type: 'success',
          duration: 1500
        })
      }
      clearInterval(this.monitoringId)
    },
    // 甘特图任务拆分
    planSplit() {
      this.$refs.splitForm.validate(async(valid, field) => {
        if (valid) {
          const res = await planMethods.planSplit(
            this.splitForm.splitGanttData
          )
          if (res.success) {
            this.splitGanttVisible = false
            this.shiftIds = []
            Object.assign(this.ganttQuery, initGanttQuery)
            this.queryPlanData(0)
          }
        }
      })
    },
    // 波会弹出是否禁止勾选
    rejectSelectable(row, indx) {
      if (row.number) {
        return true
      } else {
        return false
      }
    },
    // 驳回弹窗表格勾选 勾选了就计算驳回值 取消了就取消掉驳回值
    handleRejectSelect(val) {
      this.rejectForm.rejectGanttData.forEach(
        (item) => (item.splitNumber = '')
      )
      const persent = this.rejectForm.backTotal / this.rejectForm.prodNumber
      val.forEach((item) => {
        item.splitNumber = Math.ceil(item.number * persent)
      })
      this.rejectForm.tableSelected = val
    },
    // 甘特图任务驳回
    // planReject() {
    //   this.$refs.rejectForm.validate(async valid => {
    //     if (valid) {
    //       let arr = []
    //       if (this.rejectForm.showTableSelect) {
    //         if (this.rejectForm.tableSelected.length === 0) {
    //           this.$message({
    //             message: '请选择要驳回的任务',
    //             type: 'warning',
    //             duration: 1500
    //           })
    //           return
    //         }
    //         arr = this.rejectForm.tableSelected
    //       } else {
    //         arr = this.rejectForm.rejectGanttData
    //       }
    //       this.allLoading = true
    //       const res = await planMethods.planBack(arr)
    //       if (res.success) {
    //         this.rejectGanttVisible = false
    //         this.allLoading = false
    //         this.$message({
    //           message: '驳回成功',
    //           type: 'success',
    //           duration: 1500
    //         })
    //         this.shiftIds = []
    //         this.query()
    //       }
    //       this.allLoading = false
    //     }
    //   })
    // },
    // 甘特图任务外协
    async planOut() {
      const arr = []
      this.shiftIds.forEach((uuid) => {
        const obj = this.$refs.planCharts.gantaDataCopy.find(
          (item) => item.uuid === uuid
        )
        if (obj) arr.push(obj)
      })
      if (arr.length === 0) {
        return this.$message({
          message: '请选择要外协的任务',
          type: 'warning',
          duration: 1500
        })
      }
      if ([...new Set(arr.map((item) => item.groupType))].length > 1) {
        return this.$message({
          message: '只能选择同一类型工艺进行外协',
          type: 'warning',
          duration: 1500
        })
      }
      if (arr.some((item) => item.produceState !== 'NO')) {
        return this.$message({
          message: '只有生产状态未开始的任务才能外协',
          type: 'warning',
          duration: 1500
        })
      }
      if (arr.some((item) => item.isCache)) {
        return this.$message({
          message: '预排任务不能外协',
          type: 'warning',
          duration: 1500
        })
      }
      const res = await planMethods.planOut({
        group: arr[0].groupType,
        planIds: arr.map((item) => item.id)
      })
      if (res.success) {
        this.outDetail = res.data.content
        this.showOutDetail = true
      }
    },
    // 计算悖论
    async setParadox() {
      this.paradoxState = false
      const res = await planMethods.setParadox()
      if (res.success) {
        this.$message({
          message: '后台已自动计算悖论',
          type: 'success'
        })
        this.getParadoxstate()
      }
    },
    getParadoxstate() {
      clearInterval(this.paradoxId)
      this.paradoxId = setInterval(async() => {
        const res = await planMethods.getParadoxstate()
        if (res.success) {
          this.paradoxState = res.data.content
          if (this.paradoxState) {
            clearInterval(this.paradoxId)
          }
        }
      }, 5000)
    },
    // 获取排负荷后面的数字
    async occupy() {
      const res = await planMethods.occupy()
      if (res.success) {
        this.occupyNumber = res.data.content
      }
    },
    // 点击排负荷按钮
    async planOccupy() {
      if (!this.queryParams.lineId) {
        return this.$message.warning('请选择产线')
      }
      this.ganttQuery.loading = true
      const res = await planMethods.planOccupy(this.queryParams.lineId || null)
      if (res.success) {
        this.$message.success('排负荷成功')
        this.occupy()
        this.queryPlanData(0)
        this.ganttQuery.loading = false
      } else {
        this.ganttQuery.loading = true
      }
    },
    // 获取作业指导书
    procSop(part, work) {
      const arr = []
      work.formings.forEach(item => {
        arr.push(
          JSON.parse(JSON.stringify(item))
        )
      })
      const params = {
        currentPart: JSON.parse(JSON.stringify(part)),
        pricingFormingDtoList: arr,
        prodName: work.prodName,
        workCode: work.code
      }
      params.currentPart = Object.assign(params.currentPart, {
        pricingPrepressDtoList: params.currentPart.prepressDtos,
        pricingPrintDtoList: params.currentPart.printDtos,
        pricingAfterDtoList: params.currentPart.afterDtos
      })
      this.$refs.sopDialog.openDialog(params)
    }
  }
}
</script>
<style>
.msgBox {
  width: 520px !important;
}
</style>
<style lang="scss" scoped>
.daoPaiBtn {
  background: none;
  border: 0;
  color: #ffffff;
  font-size: 16px;
  border-right: 1px solid #ffffff;
  &:active {
    background: none !important;
    background-color: none !important;
    border-color: #ffffff;
  }
  &:hover {
    background: none !important;
    background-color: none !important;
    border-color: #ffffff;
  }
}
.shiCha {
  border: 0 !important;
  margin-left: 0 !important;
}
// 跟换机台下拉样式
.change-mach-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  div:first-child {
    margin-right: 15px;
  }
  div:last-child {
    width: 100px;
    text-align: center;
    color: red;
  }
}
// 右键菜单样式
.el-menu-vertical {
  border: 1px solid rgb(173, 181, 189);
  z-index: 100;
  width: 135px !important;
  i {
    color: #777777;
  }
}
.menuItem {
  height: 26px;
  line-height: 20px;
  text-align: center;
  background-color: #545c64;
  font-size: 14px;
  padding: 0 !important;
  overflow: hidden;
  &:hover {
    // border-radius: 10px;
    // border: 1px solid #545c64;
    background-color: #409eff;
  }
}

.plan_container {
  padding: 18px 20px 0px 20px;
  min-width: 1570px;
}
::-webkit-scrollbar-thumb {
  background-color: #b5b1b1;
}
// 顶部样式
header {
  width: 100%;
  height: 42px;
  display: flex;
  justify-content: space-between;
  position: relative;
  .tabs-tbns {
    position: absolute;
    left:35%;
    display: flex;
    align-items: center;
    .tbn_one {
      border-right: 0;
    }
    .active_btn {
      background-color: #4871b5;
      color: #ffffff;
    }
    > div {
      border: 2px solid #ccc;
      padding: 8px 12px;
      cursor: pointer;
    }
  }
  .logo_box {
    position: relative;
    width: 385px;
    height: 100%;
    background-repeat: no-repeat;
    background-position-y: center;
    .header-btns {
      position: absolute;
      right: -42%;
      top: 0;
      display: flex;
      align-items: center;
      justify-content: space-evenly;
      .hdbtn-item {
        margin-left: 10px;
        width: 48px;
        border: 1px solid #4c80d3;
        background: #cfddf4;
        padding: 4px;
        border-radius: 5px;
        color: #2b6edd;
        font-size: 14px;
        font-weight: bold;
        cursor: pointer;
        text-align: center;
      }
    }
  }

  .right_box {
    display: flex;
    justify-content: space-between;
    .statis_data {
      display: flex;
      justify-content: space-between;
      .statis_item {
        margin-right: 4px;
        width: 50px;
        height: 42px;
        background-color: #9ab8ea;
        border-radius: 3px;
        text-align: center;
        padding: 1px;
        font-family: SimSun;
        font-size: 12px;
        color: #517abe;
        line-height: 22px;
        .inner_item {
          width: 48px;
          height: 22px;
          background-color: #cfddf4;
          border-radius: 3px;
          font-family: ArialMT;
          font-size: 18px;
          line-height: 22px;
          color: #0f49a9;
        }
      }
    }
    .time_box {
      display: flex;
      align-items: flex-end;
      .environment {
        margin-right: 15px;
        font-size: 14px;
        span {
          color: #5983c8;
        }
      }
      .date {
        display: flex;
        .time {
          margin-right: 15px;
          width: 108px;
          height: 44px;
          font-size: 44px;
          font-family: Arial-BoldMT;
        }
        .date_week {
          .week {
            height: 22px;
            line-height: 30px;
            text-align: right;
          }
          .rq {
            line-height: 30px;
            height: 22px;
          }
        }
      }
    }
  }
}
// 中央主体部分样式
.main_container {
  padding: 4px;
  margin-top: 12px;
  width: 100%;
  height: calc(100vh - 130px);
  background-color: #dddddd;
  .left_con {
    min-width: 530px;
    overflow: hidden;
    width: 100%;
    height: 100%;
    .option {
      height: 59px;
      background-color: #aaaaaa;
      border-radius: 4px;
      .condition {
        display: flex;
        align-items: center;
        justify-content: space-around;
        flex-wrap: wrap;
        height: 36px;
        .con_tit {
          display: flex;
          align-items: center;
          background-color: #666666;
          padding: 2px;
          border-radius: 15px;
          font-size: 14px;
          .con_tit-item {
            cursor: pointer;
            border-radius: 15px;
            color: #fff;
            padding: 4px 8px;
            text-align: center;
            &.currentTab {
              background-color: #c4c4c4;
              color: black;
            }
          }
        }
      }
      .filter {
        width: 100%;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        background-color: #9d9d9d;
        box-shadow: 1px 1px 0px 0px #e4e4e4,
          inset 1px 1px 0px 0px rgba(148, 148, 148, 0.35);
        border-radius: 0px 0px 4px 4px;
      }
    }
    ul {
      overflow-y: auto;
      height: calc(100% - 90px);
      li {
        width: 100%;
        min-height: 60px;
        background-color: #c6c6c6;
        box-shadow: 0px 2px 0px 0px #aaaaaa;
        border-radius: 4px;
        margin-top: 4px;
        &:first-child {
          margin-top: 2px;
        }
        &:last-child {
          margin-bottom: 5px;
        }
        .proc_data {
          padding: 3px;
          min-height: 36px;
          display: flex;
          justify-content: space-between;
          white-space: nowrap;
          text-overflow: ellipsis;
          overflow: hidden;
          .back_shu {
            border-right: 2px solid transparent;
            border-image: linear-gradient(to right, #999999 95%, #ffffff 100%)
              10 10;
          }
          .liner {
            width: 2px;
            height: 29px;
            background-image: linear-gradient(90deg, #999999 0%, #ffffff 100%);
          }
          .proc_state {
            width: 34px;
            padding: 0 5px;
            .state {
              color: white;
              font-size: 10px;
              height: 14px;
              line-height: 14px;
              border-radius: 5px;
              width: 24px;
              text-align: center;
            }
            .emergy {
              background-color: red;
            }
            .stop {
              background-color: rgb(240, 105, 56);
            }
          }
          .proc_title {
            padding: 0 10px;
            width: 20%;
            height: 30px;
            .title_item {
              font-size: 12px;
              color: #666666;
              font-family: TimesNewRomanPSMT;
              label {
                font-size: 14px;
                font-weight: bold;
                color: #535353;
              }
              &:first-child {
                margin-bottom: 3px;
              }
            }
          }
          .proc_time {
            width: 20%;
            padding: 0 5px;
            display: flex;
            justify-content: center;
            .time_day {
              height: 100%;
              font-family: Impact;
              font-size: 26px;
            }
            .time_year {
              margin-left: 3px;
              div {
                font-family: ArialMT;
                font-size: 12px;
              }
              .ex_day {
                font-family: ArialMT;
                font-size: 12px;
              }
              .ex {
                font-family: ArialMT;
                font-size: 12px;
              }
            }
          }
          .proc_size {
            width: 14%;
            color: #666666;
            text-align: center;
            .prod_num {
              font-family: Impact;
              font-size: 16px;
            }
            .prod_size {
              font-family: ArialMT;
              font-size: 12px;
              white-space: nowrap;
              text-overflow: ellipsis;
              overflow: hidden;
            }
          }
          .part_process_limit {
            padding: 0 5px;
            width: 28%;
            .part_process {
              display: flex;
              align-items: center;
              justify-content: space-between;
              .part_item {
                font-family: SimSun;
                font-size: 12px;
                color: #666666;
                .item_title {
                  font-weight: bold;
                }
              }
              .part-description {
                display: flex;
                align-items: center;
                justify-content: space-evenly;
                font-size: 12px;
                div {
                  padding: 2px 4px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  margin-right: 2px;
                  border-radius: 4px;
                  color: #fff;
                }
              }
            }
            .part_limit {
              margin-top: 2px;
              font-size: 12px;
            }
          }
        }
        .proc_info {
          padding: 5px 5px 0 10px;
          display: flex;
          justify-content: space-between;
          .info_box {
            width: 87%;
            display: flex;
            justify-content: space-between;
            .info_item {
              padding: 0 10px;
              width: 15%;
              text-align: center;
            }
            .proc_desc {
              width: 20% !important;
              text-align: center;
              color: #fff;
              background-image: linear-gradient(#acacac, #acacac),
                linear-gradient(#bababa, #bababa);
              background-blend-mode: normal, normal;
              border-radius: 8px;
            }
            .proc_note {
              width: 50%;
              .note {
                float: right;
                width: calc(100% - 68px);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
              }
            }
          }
          .sale_man {
            padding: 0 5px;
            text-align: center;
            width: 50px;
            background-color: #dddddd;
            border-radius: 4px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .info_com_style {
            height: 18px;
            line-height: 18px;
            background-color: #dddddd;
            border-radius: 4px;
            color: #666666;
            font-size: 12px;
          }
        }
        .part_info {
          padding: 5px 5px 0 33px;
          position: relative;
          .to-fullview {
            position: absolute;
            top: 8px;
            left: 7px;
          }
          .part_info_item {
            background-color: #ddd;
            border-radius: 4px;
            margin-top: 2px;
            display: flex;
            height: 26px;
            align-items: center;
            ::v-deep .el-checkbox {
              display: flex;
              align-items: center;
              background-color: #ddd;
              border-radius: 4px;
              height: 26px;
            }
            .check_label {
              position: relative;
              padding-left: 8px;
              width: 100px;
              white-space: nowrap;
              text-overflow: ellipsis;
              overflow: hidden;
              padding-right: 13px;
              display: inline-block;
              vertical-align: top;
              color: #666;
              .btn_sop {
                position: absolute;
                right: 0;
                top: 52%;
                transform: translateY(-50%);
              }
            }
          }
        }
      }
      .li_check {
        background-color: #bbbddf;
      }
      .li_inverted {
        background-color: #d2b42c;
        cursor: not-allowed;
      }
      .li_walkthrough {
        background-color: #d2b42c;
        cursor: not-allowed;
      }
      .li_light_heght {
        background-color: #ab86c0;
      }
    }
    .reason-tooltip {
      position: fixed;
      left: 0;
      top: 0;
      z-index: 2;
      padding: 10px;
      border: 1px solid #ccc;
      border-radius: 5px;
      background-color: #fff;
      box-shadow: 1px 1px 1px rgb(214, 208, 208);
    }
  }

  .right_con {
    position: relative;
    background: #ddd;
    width: 100%;
    height: 100%;
    // 面板开关
    .pane_btn {
      position: absolute;
      top: calc(50% - 40px);
      border-radius: 2px;
      text-align: center;
      width: 12px;
      font-size: 12px;
      height: 40px;
      z-index: 12 !important;
      border: none;
      background: #282a2ba3;
      opacity: 0.9;
      color: rgb(147, 148, 148);
      border: none;
      outline: none;
      transition: all 0.5s;
      &:hover {
        background: #1a1a1ade;
        color: #fff;
      }
      .pane_open {
        // transform: rotate(90deg);
      }
    }
    // 日期选择
    .date_picker {
      position: absolute;
      z-index: 9;
      top: 6px;
      left: 8px;
    }
  }
}

// 驳回弹窗
.back-dialog {
  ::v-deep .el-dialog__body {
    padding-top: 0;
    padding-bottom: 0;
  }
  ::v-deep .el-dialog__footer {
    padding-bottom: 5px;
  }
}
// 任务拆分/驳回窗口样式
.split-form,
.reject-form {
  .reject-form-top {
    .no-border {
      ::v-deep .el-input__inner {
        border: none;
      }
    }
    ::v-deep .el-input__inner {
      height: 23px;
    }
  }
  ::v-deep tbody {
    td {
      padding: 0;
      .cell {
        padding: 10px 0;
        .el-input__inner {
          height: 23px;
        }
        .el-form-item__error {
          top: 86%;
        }
      }
    }
  }
}
// 底部样式
footer {
  height: 48px;
  padding: 8px 5px;
  display: flex;
  justify-content: space-between;
  // 按钮框
  .left_option {
    display: flex;
    align-items: center;
    justify-content: center;
    .inverte_plan {
      background-color: #666;
      border-radius: 15px;
      padding: 0 5px;
      height: 32px;
      line-height: 32px;
      margin-right: 10px;
      span {
        cursor: pointer;
        padding: 0 10px;
        display: block;
        font-size: 16px;
        color: #fff;
      }
      span:first-child {
        border-right: 1px solid;
        margin-right: 10px;
      }
      span:nth-child(2) {
        padding: 0;
      }
    }
    .sort-select {
      margin: 0 10px;
      ::v-deep .el-input__inner {
        border-radius: 15px;
        width: 100px;
        background-color: #666666;
        color: #fff;
      }
    }
    // 黑色圆角按钮
    .info_btn {
      margin: 0 10px;
      font-size: 16px;
      line-height: 12px;
      background-image: linear-gradient(#666666, #666666),
        linear-gradient(#0f49a9, #0f49a9);
      &:active {
        background: #979999;
      }
    }
    // 文字按钮
    .txt_btn {
      font-size: 16px;
      line-height: 16px;
      color: #666666;
      &:active {
        color: #d1cfcf;
      }
    }
    // 红色圆角
    .red_btn {
      background: red;
      font-size: 16px;
      line-height: 12px;
      margin-right: 10px;
      &:active {
        background: rgb(233, 103, 103);
      }
    }
    // 橙色圆角按钮
    .war_btn {
      font-size: 16px;
      line-height: 12px;
      background-image: linear-gradient(#e97c12, #e97c12),
        linear-gradient(#0f49a9, #0f49a9);
      &:active {
        background: rgb(241, 156, 106);
      }
    }
    .btn_f_size {
      font-size: 16px;
      line-height: 12px;
    }
  }
  // 色块说明
  .mid_desc {
    display: flex;
    align-items: center;
    justify-content: center;
    .desc {
      margin-left: 8px;
      display: flex;
      .color_block {
        width: 15px;
        height: 15px;
        border-radius: 2px;
      }
      .color_desc {
        margin-left: 5px;
        height: 15px;
        line-height: 15px;
        font-size: 14px;
      }
    }
  }
  // 右侧信息
  .right_ca {
    width: 30%;
    display: flex;
    align-items: center;
    justify-content: center;
    .date_df_con {
      display: flex;
      width: 100%;
      background-color: #11408e;
      padding: 1px;
      border-radius: 4px;
      .df_item {
        width: 33.3%;
        height: 25px;
        line-height: 25px;
        font-family: NSimSun;
        font-size: 14px;
        font-weight: bold;
        color: #fff;
        text-align: center;
        cursor: pointer;
        &:hover {
          background: #5388e0;
          border-radius: 4px;
        }
      }
    }
  }
}
</style>
<style>
.splitter-pane.vertical.splitter-paneR {
  transition: all 0.5s;
  padding-left: 0 !important;
}

.splitter-pane-resizer.vertical {
  transition: all 0.5s;
  display: none;
}
</style>
<style rel="stylesheet/scss" lang="scss">
.chart {
  canvas {
    border-radius: 4px !important;
    z-index: 8;
  }
}

.plan_container {
  footer {
    .left_option {
      #none_bg_bor_sel {
        .el-input--mini .el-input__inner {
          height: 32px;
          line-height: 32px;
          border: none !important;
          background: none !important;
          color: #fff;
          font-size: 14px;
          padding: 0 15px;
        }
        .el-input__suffix {
          top: 1px;
        }
        .el-input--mini .el-input__icon {
          line-height: 20px;
        }
        .el-select .el-input .el-select__caret {
          font-size: 14px;
        }
      }
    }
  }
}

// element样式复写
.left_con {
  .option {
    .condition {
      /*  车间树形下拉样式修改 */
      .vue-treeselect__menu {
        width: 200px;
      }
      .vue-treeselect__single-value {
        color: #fff;
      }
      .vue-treeselect__placeholder {
        color: #fff;
      }
      .vue-treeselect__control {
        padding-left: 15px;
        height: 28px;
        border-radius: 15px;
        font-size: 14px;
        background-color: #666;
        color: #fff;
        border: none;
      }
      .vue-treeselect__placeholder,
      .vue-treeselect__single-value {
        line-height: 28px;
      }
      /* end */

      .el-radio-group {
        background-color: #666666;
        border-radius: 15px;
        .el-radio-button {
          padding: 2px;
        }
        .el-radio-button:first-child .el-radio-button__inner {
          border-radius: 15px;
          border: none;
        }
        .el-radio-button--mini .el-radio-button__inner {
          border-radius: 0;
          border: none;
          padding: 5px 15px;
        }
        .el-radio-button__inner {
          border: 1px solid #dcdfe6;
          border-left: 0;
          color: #fff;
          transition: all 0.3s;
          border-radius: 0;
          background: transparent;
          font-size: 14px;
        }
        .el-radio-button__orig-radio:checked + .el-radio-button__inner {
          background-color: #c6c6c6;
          border-radius: 12px;
          box-shadow: none;
          color: #666666;
        }
      }
      .el-input__inner {
        border-radius: 15px;
        font-size: 14px;
        background-color: #666666;
        color: #ffffff;
        border: none;
      }
      // 输入框placeholder文字颜色改变
      input::-webkit-input-placeholder {
        color: #fff;
      }
      input::-moz-input-placeholder {
        color: #fff;
      }
      input::-ms-input-placeholder {
        color: #fff;
      }
    }

    .filter {
      .el-radio {
        color: #fff;
        .el-radio__label {
          // font-size: 12px;
        }
      }
      .isback-checkbox {
        margin-left: 5px;
        color: #fff;
        .el-checkbox__label {
          color: #fff !important;
        }
      }
      .el-radio__input.is-checked .el-radio__inner {
        border-color: transparent;
        background: #666666;
      }
      .el-radio__input.is-checked + .el-radio__label {
        color: #fff;
      }

      .el-input__inner {
        font-size: 14px;
        border-radius: 15px;
        background-color: transparent;
        color: #fff !important;
        border: none;
      }
      // 输入框placeholder文字颜色改变
      input::-webkit-input-placeholder {
        color: #fff;
      }
      input::-moz-input-placeholder {
        color: #fff;
      }
      input::-ms-input-placeholder {
        color: #fff;
      }
    }
  }

  .proc_info {
    .el-button--mini.is-circle {
      padding: 2px;
    }
  }

  .part_info {
    .el-checkbox__inner {
      left: 5px;
    }
    .el-tag--mini {
      height: 18px;
      line-height: 17px;
      margin-right: 3px;
      border-color: #ddd;
    }
    .el-collapse {
      width: 95%;
      margin-right: 3px;
      border: none;
      .el-collapse-item__header {
        border-radius: 4px;
        height: 26px;
        line-height: 26px;
        background-color: #ddd;
        font-size: 12px;
        border-bottom: none;
      }
      .el-collapse-item__wrap {
        background-color: unset;
        border-bottom: none;
        overflow-x: auto;
      }
      .el-collapse-item__content {
        padding-bottom: 1px;
      }
    }
  }
  .el-pagination button:disabled {
    background-color: transparent;
  }
  .el-pagination .btn-prev,
  .el-pagination .btn-next {
    background-color: transparent;
  }
  .el-pager {
    li {
      background: transparent;
    }
  }
}

// 确认提示框
.el-message-box__wrapper {
  z-index: 9999999 !important;
}

.right_con {
  .date_picker {
    .el-range-editor--mini .el-range-input {
      background: transparent;
      color: #22509a;
      font-family: Impact;
      font-size: 14px;
    }
    .el-range-editor--mini.el-input__inner {
      height: 22px;
    }
    .el-range-editor--mini .el-range-separator {
      line-height: 13px;
    }
    .el-input__inner {
      background-color: #a4c1f1;
      border-radius: 15px;
      font-size: 16px;
      font-family: Impact;
      border: 2px solid #6692da;
      color: #22509a;
    }
    .el-input--suffix .el-input__inner {
      padding-right: 25px;
    }
  }
}
</style>
