<template>
  <div id="app" class="advanced-form">
    <!-----------------------------------form-------------------------------------------->
    <el-form
      v-if="configuration.length > 0 && configuration[0].layoutType == 'form'"
      :ref="formName"
      :class="funType == 'search' ? 'form-ele' : ''"
      :model="headFormData"
      size="mini"
    >
      <el-row>
        <el-col
          v-for="(item, index) in configuration"
          v-if="item.visible"
          :key="index"
          :span="item.width"
          style="padding-right: 10px"
        >
            <el-form-item
              :label="funType == 'search' ? '' : item.label"
              :prop="item.fieldName"
              :label-width="funType == 'search' ? '' : labelWidth"
              :rules="item.validateRules"
              :class="item.disable ? 'reditem' : ''"
              @click.native="handleLabelClick(item)"
            >
              <el-input
                clearable
                :ref="
                  item.fieldName == 'blurry' && item.label == '模糊搜索'
                    ? 'blurryInput'
                    : ''
                "
                v-if="item.inputType === 'input'"
                v-model="headFormData[item.fieldName]"
                :disabled="item.readonly"
                :placeholder="
                  funType == 'search'
                    ? item.label
                    : item.readonly
                    ? ''
                    : '请输入'
                "
                @input="
                  (val) => {
                    handleFormInputChange(val, item);
                  }
                "
                @change="
                  (val) => {
                    handleFormInputChange2(val, item);
                  }
                "
              />
              <el-input
                clearable
                v-if="item.inputType === 'textarea'"
                v-model="headFormData[item.fieldName]"
                type="textarea"
                :disabled="item.readonly"
                :placeholder="funType == 'search' ? item.label : '请输入'"
                @dblclick.native="handleTextareaDblclick(item.fieldName)"
              />
              <el-date-picker
                v-else-if="item.inputType === 'datetime'"
                v-model="headFormData[item.fieldName]"
                type="datetime"
                :placeholder="item.label"
                format="yyyy-MM-dd HH:mm:ss"
                value-format="yyyy-MM-dd HH:mm:ss"
                style="width: 100%"
                size="mini"
                :disabled="item.readonly"
                @change="
                  (val) => {
                    handleClick(val, item);
                  }
                "
              />
              <el-date-picker
                v-else-if="item.inputType === 'date'"
                v-model="headFormData[item.fieldName]"
                type="date"
                :placeholder="item.label"
                style="width: 100%"
                value-format="yyyy-MM-dd"
                :disabled="item.readonly"
                @change="
                  (val) => {
                    handleClick(val, item);
                  }
                "
              />
              <!-- 工单-客户搜索框 -->
              <el-popover
                id="inputPop"
                v-else-if="item.inputType === 'inputPop'"
                ref="popover"
                placement="bottom"
                width="500"
                trigger="click"
                @show="getCustomer(cusQuery)"
              >
                <div class="cus_box">
                  <div class="search_header">
                    <el-select
                      v-model="cusQuery.customerTypeId"
                      size="mini"
                      class="filter-item"
                      style="width: 180px"
                      clearable
                      placeholder="客户类型"
                      @visible-change="cusTypeChange"
                    >
                      <el-option
                        v-for="item in cusTypes"
                        :key="item.id"
                        :label="item.name"
                        :value="item.id"
                      />
                    </el-select>
                    <el-input
                      v-model="cusQuery.blurry"
                      clearable
                      size="mini"
                      placeholder="客户名称"
                      style="width: 200px"
                      @keyup.enter.native="getCustomer(cusQuery)"
                    />
                    <el-button
                      size="mini"
                      icon="el-icon-search"
                      @click="getCustomer(cusQuery)"
                      >查询</el-button
                    >
                  </div>
                  <div class="cus_table">
                    <el-table
                      border
                      highlight-current-row
                      :data="customers"
                      style="width: 100%"
                      @current-change="handleCustomerCurrentChange"
                      @row-dblclick="handleDblClick"
                    >
                      <el-table-column prop="name" label="客户名称" />
                      <el-table-column
                        prop="linkman"
                        label="联系人"
                        width="150"
                      />
                      <el-table-column
                        prop="tel"
                        label="联系电话"
                        width="150"
                      />
                    </el-table>
                    <el-pagination
                      small
                      layout="prev, pager, next"
                      :total="total"
                      :page-size.sync="cusQuery.size"
                      :current-page.sync="cusQuery.current"
                      @current-change="pageChange"
                    />
                  </div>
                </div>
                <el-input
                  slot="reference"
                  v-model="query.cusName"
                  clearable
                  size="small"
                  placeholder="客户名称"
                  style="width: 100%"
                  class="filter-item"
                  @clear="clearCusId"
                />
              </el-popover>
              <el-date-picker
                v-else-if="item.inputType === 'timerange'"
                v-model="headFormData[item.fieldName]"
                type="datetimerange"
                range-separator="|"
                :start-placeholder="item.label"
                end-placeholder="结束日期"
                format="yyyy-MM-dd HH:mm:ss"
                value-format="yyyy-MM-dd HH:mm:ss"
                style="width: 100%"
                :disabled="item.readonly"
                @change="
                  (val) => {
                    handleClick(val, item);
                  }
                "
              />
              <el-date-picker
                v-else-if="item.inputType === 'daterange'"
                v-model="headFormData[item.fieldName]"
                type="daterange"
                range-separator="|"
                :start-placeholder="item.label"
                end-placeholder="结束日期"
                format="yyyy-MM-dd"
                value-format="yyyy-MM-dd"
                style="width: 100%"
                :disabled="item.readonly"
                @change="
                  (val) => {
                    handleClick(val, item);
                  }
                "
              />
              <date-range-picker
                v-else-if="item.inputType === 'daterangeSelect'"
                v-model="headFormData[item.fieldName]"
                :disabled="item.readonly"
                style="width: 100%"
                class="date-item"
              />

              <el-checkbox
                v-else-if="item.inputType === 'checkbox'"
                v-model="headFormData[item.fieldName]"
                size="mini"
                :disabled="item.readonly"
                :readonly="item.readonly"
                @change="handleCheckBoxChange($event, item)"
              />
              <el-cascader
                v-else-if="item.inputType === 'treeSelect'"
                v-model="headFormData[item.fieldName]"
                style="width: 100%"
                class="filter-item"
                :options="defaultOptions"
                :props="defaultProps"
                clearable
              />

              <el-input
                v-else-if="item.inputType === 'dialog'"
                v-model="headFormData[item.fieldName]"
                :readonly="item.triggerType === 'dblclick' ? item.readonly : false"
                :disabled="item.triggerType === 'dblclick' ? false : item.readonly"
                placeholder="请选择"
                @dblclick.native="
                  item.triggerType === 'dblclick' && !item.readonly
                    ? handleFormClick(item.fieldName)
                    : cancelClick()
                "
                @click.native="
                  item.triggerType !== 'dblclick' && !item.readonly
                    ? handleFormClick(item.fieldName)
                    : cancelClick()
                "
                @change="handleChange"
                clearable
              >
                <i
                  slot="suffix"
                  class="el-input__icon el-icon-search"
                  style="cursor: pointer;"
                  @click.stop="
                    item.readonly
                      ? cancelClick()
                      : handleFormClick(item.fieldName)
                  "
                ></i>
              </el-input>

              <el-input
                v-else-if="item.inputType === 'money'"
                v-model="headFormData[item.fieldName]"
                :disabled="item.readonly"
                clearable
              >
                <span>{{ item.fieldName | filterMoney }}</span>
              </el-input>

              <el-input
                v-else-if="item.inputType === 'text'"
                v-model="headFormData[item.fieldName]"
                clearable
                :disabled="item.readonly"
                :placeholder="
                  funType == 'search'
                    ? item.label
                    : item.readonly
                    ? ''
                    : '请输入'
                "
              >
                <span>{{ item.fieldName }}</span>
              </el-input>
              <el-select-v2
                v-else-if="item.inputType === 'select'"
                v-model="headFormData[item.fieldName]"
                :options="Array.isArray(item.dataSource) ? item.dataSource : []"
                style="width: 100%"
                :placeholder="funType == 'search' ? item.label : '请选择'"
                clearable
                size="mini"
                :disabled="item.readonly"
                :filter-method="
                  (val) => {
                    filter(val, index);
                  }
                "
                :filterable="item.filterable || false"
                @change="
                  (val) => {
                    handleFormSelectChange(val, item);
                  }
                "
                @visible-change="(val) => handleVisibleChange(val, index)"
                @clear="(val) => handleSelectClear(val, index)"
              />

              <el-select-v2
                v-else-if="item.inputType === 'editable-select'"
                v-model="headFormData[item.fieldName]"
                :options="Array.isArray(item.dataSource) ? item.dataSource : []"
                filterable
                allow-create
                default-first-option
                size="mini"
                style="width: 100%"
                :placeholder="funType == 'search' ? item.label : '请选择'"
                clearable
                :disabled="item.readonly"
                :filter-method="
                  (val) => {
                    filter(val, index);
                  }
                "
                @change="
                  (val) => {
                    handleFormSelectChange(val, item);
                  }
                "
                @visible-change="(val) => handleVisibleChange(val, index)"
              />
              <el-select
                v-else-if="
                  item.inputType === 'multi-select' &&
                  isCustomSelect &&
                  item.fieldName == 'detailDtoList'
                "
                v-model="headFormData[item.fieldName]"
                multiple
                style="width: 100%"
                :placeholder="funType == 'search' ? item.label : '请选择'"
                clearable
                value-key="peopleId"
                :disabled="item.readonly"
                :filter-method="
                  (val) => {
                    filter(val, index);
                  }
                "
                @change="
                  (val) => {
                    handleFormSelectChange(val, item);
                  }
                "
              >
                <div class="selectTitle">
                  <span>人员名称</span>
                  <span>完成数量</span>
                </div>
                <el-option
                  v-for="option in item.dataSource"
                  :key="option.key"
                  :value="option"
                  :label="option.label"
                >
                  <span
                    style="
                      width: 165px;
                      display: inline-block;
                      text-align: center;
                    "
                    >{{ option.label }}</span
                  >
                  <el-input
                    v-model="option.number"
                    oninput='value = (value.match(/^[0-9]+(\.[0-9]{0,3})?/g) ?? [""])[0]'
                    style="width: 165px"
                    placeholder="请输入完成数量"
                    @click.native.stop
                    @change="
                      handleFormSelectChange(headFormData[item.fieldName], item)
                    "
                  />
                </el-option>
              </el-select>
              <el-select-v2
                v-else-if="item.inputType === 'multi-select'"
                v-model="headFormData[item.fieldName]"
                :options="Array.isArray(item.dataSource) ? item.dataSource : []"
                multiple
                style="width: 100%"
                size="mini"
                :placeholder="funType == 'search' ? item.label : '请选择'"
                clearable
                :disabled="item.readonly"
                :filter-method="
                  (val) => {
                    filter(val, index);
                  }
                "
                @change="
                  (val) => {
                    handleFormSelectChange(val, item);
                  }
                "
                @visible-change="(val) => handleVisibleChange(val, index)"
              />

              <el-radio-group
                v-else-if="item.inputType === 'radio'"
                v-model="headFormData[item.fieldName]"
                style="width: 100%"
                :disabled="item.readonly"
              >
                <el-radio
                  v-for="option in item.dataSource"
                  :key="option.key"
                  :label="option.key"
                >
                  {{ option.label }}
                </el-radio>
              </el-radio-group>
              <!-- @select="selectDepart" -->
              <treeselect
                v-else-if="item.inputType === 'material_type'"
                v-model="headFormData[item.fieldName]"
                :options="item.dataSource"
                style="width: 100%; height: 28px !important"
                placeholder="选择类型"
                no-options-text="暂无数据"
                :load-options="loadTypes"
              />

              <!-- <el-select
                v-else-if="item.inputType === 'filter'"
                v-model="headFormData[item.fieldName]"
                multiple
                style="width: 100%"
                :placeholder="funType == 'search' ? item.label : '请选择'"
                filterable
                :disabled="item.readonly"
                @change="
                  val => {
                    handleFormSelectChange(val, item);
                  }
                "
              >
                <el-option
                  v-for="option in item.dataSource"
                  :key="option.key"
                  :value="option.value"
                  :label="option.label"
                />
              </el-select> -->

              <!-- <template v-else>
              <el-checkbox
                v-if="item.inputType === 'checkbox'"
                v-model="headFormData[item.fieldName]"
                v-on:click.native.prevent
                :readonly="item.readonly"
              ></el-checkbox>
              <el-input v-else :readonly="true" v-model="headFormData[item.fieldName]"></el-input>
              </template>-->
            </el-form-item>
        </el-col>

        <!-- 操作按钮 -->
        <el-col v-if="deliveryButtonShow" :span="6" class="corp-btns">
          <el-button
            v-for="(item2, index2) in buttonData"
            :key="index2"
            :type="item2.type"
            :icon="item2.icon"
            size="mini"
            style="margin-bottom: 18px"
            @click="clickFormBtn(item2.icon)"
            >{{ item2.text }}</el-button
          >
          <slot name="btnsRight"/>
        </el-col>

      </el-row>
    </el-form>

    <!----------------------- table ---------------------------------------->
    <div
      v-if="configuration.length > 0 && configuration[0].layoutType == 'table'"
      :class="[funType == 'search' ? '' : 'table-th']"
    >
      <el-form :ref="formName" :model="tableData" size="mini" class="tableForm">
        <el-row style="margin-top: 0px">
          <div class="my_table" style="width: 100%">
            <el-table
              :show-summary="isShowSummary"
              :summary-method="sumMethods"
              ref="report-table"
              :key="Math.random()"
              v-loading="loading"
              border
              :height="minHeight ? minHeight : 500"
              :data="tableData.content"
              :size="size ? size : 'mini'"
              stripe
              highlight-current-row
              :max-height="tableHeight"
              :row-class-name="tableRowClassName"
              :row-key="getRowKey"
              :expand-row-keys="expandedRows"
              @expand-change="exChange"
              @selection-change="selectionChange"
              @select="onTableSelect"
              @select-all="selectionRowAll"
              @header-dragend="handleHeaderDragend"
              @row-dblclick="handleTableRowDblClick"
            >
              <slot name="selection" />
              <template v-if="showSelect">
                <el-table-column
                  type="selection"
                  width="55"
                  :reserve-selection="true"
                />
              </template>
              <slot name="expand" />
              <template v-if="showIndex">
                <el-table-column type="index" label="序号" width="55" />
              </template>
              <template v-for="(item, index) in configuration">
                <el-table-column
                  v-if="item.visible"
                  :key="index"
                  :label="item.label"
                  :prop="item.fieldName"
                  :show-overflow-tooltip="true"
                  :width="item.width"
                  :sortable="item.sortable"
                  :fixed="
                    item.fixed
                      ? item.fixed
                      : item.inputType === 'operate'
                      ? 'right'
                      : false
                  "
                >
                  <template v-slot="scope">
                    <el-form-item
                      :prop="'content.' + scope.$index + '.' + item.fieldName"
                      :rules="item.validateRules"
                    >
                      <div v-if="item.inputType === 'input'">
                        <el-tooltip
                          class="item"
                          effect="dark"
                          :content="String(scope.row[item.fieldName])"
                          placement="top"
                          :disabled="
                            String(scope.row[item.fieldName]).length < 15
                          "
                        >
                          <el-input
                            v-model="scope.row[item.fieldName]"
                            placeholder="请输入内容"
                            size="mini"
                            :disabled="item.readonly"
                            clearable
                            @change="
                              handleTableChange(
                                scope.row,
                                item.fieldName,
                                scope.$index
                              )
                            "
                            @blur="
                              handleTableBlur(
                                scope.row,
                                item.fieldName,
                                scope.$index
                              )
                            "
                            @focus="
                              handleTableFocus(
                                scope.row,
                                item.fieldName,
                                scope.$index
                              )
                            "
                            @input="
                              (val) => {
                                handleTableInputChange(val, item, scope.$index);
                              }
                            "
                          />
                        </el-tooltip>
                      </div>
                      <el-switch
                        v-else-if="item.inputType === 'switch'"
                        v-model="scope.row[item.fieldName]"
                        active-color="#409EFF"
                        inactive-color="#F56C6C"
                        :disabled="item.readonly"
                        @change="
                          (val) => {
                            handleSwitchChange(val, scope.$index, item);
                          }
                        "
                      />
                      <el-date-picker
                        v-else-if="item.inputType === 'date'"
                        v-model="scope.row[item.fieldName]"
                        type="date"
                        placeholder="选择日期"
                        format="yyyy-MM-dd"
                        value-format="yyyy-MM-dd"
                        style="width: 100%"
                        size="mini"
                        :disabled="item.readonly"
                        @change="
                          handleTableChange(
                            scope.row,
                            item.fieldName,
                            scope.$index
                          )
                        "
                      />
                      <div v-else-if="item.inputType === 'icon'">
                        <el-button
                          type="text"
                          :icon="item.icon ? item.icon : 'el-icon-tickets'"
                          @click="
                            toFullView(scope.row, item.fieldName, scope.$index)
                          "
                        />
                      </div>
                      <el-date-picker
                        v-else-if="item.inputType === 'datetime'"
                        v-model="scope.row[item.fieldName]"
                        type="datetime"
                        placeholder="选择日期"
                        format="yyyy-MM-dd HH:mm:ss"
                        value-format="yyyy-MM-dd HH:mm:ss"
                        style="width: 100%"
                        size="mini"
                        :disabled="item.readonly"
                        @change="
                          handleTableChange(
                            scope.row,
                            item.fieldName,
                            scope.$index
                          )
                        "
                      />
                      <el-checkbox
                        v-else-if="item.inputType === 'checkbox'"
                        v-model="scope.row[item.fieldName]"
                        size="mini"
                        :disabled="item.readonly"
                        @change="
                          handleTableChange(
                            scope.row,
                            item.fieldName,
                            scope.$index
                          )
                        "
                      />
                      <el-input
                        v-else-if="item.inputType === 'dialog'"
                        v-model="scope.row[item.fieldName]"
                        :readonly="item.triggerType === 'dblclick' ? item.readonly : false"
                        :disabled="item.triggerType === 'dblclick' ? false : item.readonly"
                        size="mini"
                        clearable
                        @dblclick.native="
                          item.triggerType === 'dblclick' && !item.readonly
                            ? handleCellClick(
                                scope.row,
                                item.fieldName,
                                scope.$index
                              )
                            : cancelClick()
                        "
                        @click.native="
                          item.triggerType !== 'dblclick' && !item.readonly
                            ? handleCellClick(
                                scope.row,
                                item.fieldName,
                                scope.$index
                              )
                            : cancelClick()
                        "
                        @change="
                          handleTableChange(
                            scope.row,
                            item.fieldName,
                            scope.$index
                          )
                        "
                      >
                        <i
                          slot="suffix"
                          class="el-input__icon el-icon-search"
                          style="cursor: pointer;"
                          @click.stop="
                            item.readonly
                              ? cancelClick()
                              : handleCellClick(
                                  scope.row,
                                  item.fieldName,
                                  scope.$index
                                )
                          "
                        />
                      </el-input>
                      <el-select
                        v-else-if="item.inputType === 'select'"
                        v-model="scope.row[item.fieldName]"
                        placeholder="请选择"
                        clearable
                        filterable
                        size="mini"
                        :disabled="item.readonly"
                        :loading="scope.row.loading"
                        @change="
                          handleTableChange(
                            scope.row,
                            item.fieldName,
                            scope.$index
                          )
                        "
                        @visible-change="
                          (val) =>
                            handleTableVisibleChange(val, index, scope.$index)
                        "
                      >
                        <el-option
                          v-for="opt in item.dataSource"
                          :key="opt.key"
                          :label="opt.label"
                          :value="opt.value"
                        />
                      </el-select>
                      <el-select
                        v-else-if="item.inputType === 'multi-select'"
                        v-model="scope.row[item.fieldName]"
                        multiple
                        style="width: 100%"
                        placeholder="请选择"
                        clearable
                        :disabled="item.readonly"
                        collapse-tags
                        :loading="scope.row.loading"
                        @change="
                          handleTableChange(
                            scope.row,
                            item.fieldName,
                            scope.$index
                          )
                        "
                        @visible-change="
                          (val) =>
                            handleTableVisibleChange(val, index, scope.$index)
                        "
                      >
                        <el-option
                          v-for="option in item.dataSource"
                          :key="option.key"
                          :value="option.value"
                          :label="option.label"
                        />
                      </el-select>
                      <div v-else-if="item.inputType === 'text'">
                        <span
                          v-if="isHtml"
                          v-html="scope.row[item.fieldName]"
                        />
                        <span v-else :style="fontSizeStyle">
                          {{
                            scope.row[item.fieldName]
                              | filterState(item.fieldName)
                          }}
                        </span>
                      </div>
                      <!-- 帮助-操作日志 特异性处理 -->
                      <div v-else-if="item.inputType === 'tag'">
                        <el-tag
                          v-if="
                            item.fieldName === 'time' && scope.row.time <= 300
                          "
                          >{{ scope.row.time }}ms</el-tag
                        >
                        <el-tag
                          v-else-if="
                            item.fieldName === 'time' && scope.row.time <= 1000
                          "
                          type="warning"
                          >{{ scope.row.time }}ms</el-tag
                        >
                        <el-tag
                          v-else-if="
                            item.fieldName === 'time' && scope.row.time > 1000
                          "
                          type="danger"
                          >{{ scope.row.time }}ms</el-tag
                        >
                      </div>
                      <!-- 插槽名用  fieldName  避免一个页面需要多个插槽的情况-->
                      <slot
                        v-else-if="item.inputType === 'button'"
                        :name="item.fieldName"
                        :row="scope.row"
                      />

                      <template v-else-if="item.inputType === 'operate'">
                        <template>
                          <!-- 工单按钮特殊化处理 -->
                          <div v-if="item.type == 'work'" style="">
                            <slot name="operate" :row="scope.row" />
                          </div>
                        </template>
                        <template
                          v-if="
                            !statusShowBtn &&
                            item.type !== 'work' &&
                            item.type !== 'statusShowDisa'
                          "
                        >
                          <el-button-group>
                            <el-button
                              v-for="(item2, index2) in item.buttonData"
                              :key="index2"
                              :type="item2.type"
                              :icon="item2.icon"
                              size="mini"
                              style="margin: 2px; border-radius: 3px"
                              @click="
                                () =>
                                  handleTableClick(
                                    scope.row,
                                    item2.handleType,
                                    scope.$index
                                  )
                              "
                              >{{ item2.text }}</el-button
                            >
                          </el-button-group>
                        </template>
                        <!-- 开启根据状态显示对应按钮 -->
                        <template
                          v-if="
                            statusShowBtn &&
                            item.type !== 'work' &&
                            item.type !== 'statusShowDisa'
                          "
                        >
                          <template v-for="(item2, index2) in item.buttonData">
                            <!-- !item2.btnPermission 兼容其他页面按钮没有btnPermission字段 -->
                            <el-button
                              v-if="
                                item2.status.includes(scope.row.state) &&
                                (!item2.btnPermission ||
                                  item2.btnPermission.includes(
                                    scope.row.btnPermission
                                  ))
                              "
                              :key="index2"
                              style="margin: 2px; border-radius: 3px"
                              :type="item2.type"
                              :icon="item2.icon"
                              size="mini"
                              :disabled="
                                (item2.status.includes(scope.row.state) &&
                                  scope.row.state == 'FINISHED' &&
                                  item2.handleType == 'finish') ||
                                (item2.handleType == 'bind' &&
                                  scope.row.outStorageStyle != '生产领料' &&
                                  scope.row.outStorageStyle)
                              "
                              @click="
                                () =>
                                  handleTableClick(
                                    scope.row,
                                    item2.handleType,
                                    scope.$index
                                  )
                              "
                              >{{ item2.text }}</el-button
                            >
                          </template>
                        </template>
                        <template
                          v-if="statusShowBtn && item.type == 'statusShowDisa'"
                        >
                          <el-button
                            v-for="(item2, index2) in item.buttonData"
                            :key="index2"
                            style="margin: 2px; border-radius: 3px"
                              :type="item2.type"
                              :icon="item2.icon"
                              size="mini"
                            :disabled="
                                !(
                                  item2.status.includes(scope.row.state) &&
                                  (!item2.btnPermission ||
                                    item2.btnPermission.includes(
                                      scope.row.btnPermission
                                    ))
                                )
                              "
                              @click="
                                () =>
                                  handleTableClick(
                                    scope.row,
                                    item2.handleType,
                                    scope.$index
                                  )
                              "
                              >{{ item2.text }}</el-button
                            >
                        </template>
                      </template>
                    </el-form-item>
                  </template>
                </el-table-column>
              </template>
            </el-table>
          </div>
        </el-row>
        <div v-if="!footerShow">
          <el-pagination
            v-show="!hidePage"
            :current-page="pager.current"
            :page-sizes="pageSizes"
            :page-size="pager.size"
            layout="total, sizes, prev, pager, next"
            :total="tableData.totalElements"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
        <div
          v-else
          style="
            display: flex;
            align-items: center;
            justify-content: space-between;
          "
        >
          <el-pagination
            v-show="!hidePage"
            :current-page="pager.current"
            :page-sizes="pageSizes"
            :page-size="pager.size"
            layout="total, sizes, prev, pager, next"
            :total="tableData.totalElements"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
          <slot name="footer" />
        </div>
      </el-form>
    </div>
  </div>
</template>

<script>
import { initData } from "@/api/data";
import ElSelectV2 from "el-select-v2";
import ColumnConfig from "../ColumnConfig";
import { numberToUpper } from "@/utils/configuration.js";
import PinyinMatch from "pinyin-match";
import { iframeLocation } from "@/utils/index.js";
import { validateTable } from "@/utils/validate";
import bus from "@/utils/bus";
import request from "@/utils/request";
import { updateDoc } from "@/api/login";

import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import { LOAD_CHILDREN_OPTIONS } from "@riophae/vue-treeselect";
import { queryMatType } from "@/api/base/materialType";
import DateRangePicker from "@/components/DateRangePicker";
let AdvancedForm_that_ = "";
export default {
  name: "App",
  filters: {
    filterMoney(val) {
      if (val) {
        return numberToUpper(val);
      }
    },
    filterState(val, val2) {
      if (val && val2 == "state") {
        let state = "";
        switch (val) {
          case "SAVED":
            state = "保存";
            break;
          case "SUBMITTED":
            state = "提交";
            break;
          case "REVIEWED":
            state = "审核";
            break;
          case "FINISHED":
            state = "完成";
            break;
          case "DELETED":
            state = "作废";
            break;
          case "OVER":
            state = "结束";
            break;
          case "APPROVED":
            state = "审批";
            break;
        }
        return state;
      } else if (val2) {
        let num = -1;
        let isText = "";
        switch (val2) {
          case "number":
            num = AdvancedForm_that_.numberDecimal;
            break;
          case "price":
            num = AdvancedForm_that_.priceDecimal;
            break;
          case "amount":
            num = AdvancedForm_that_.amountDecimal;
            break;
          case "isCost":
            isText = val ? "已保存" : "未保存";
            break;
        }
        if (isText != "") {
          return isText;
        }
        if (num > -1) {
          if (Number(val).toString() == "NaN") {
            return val; // 非数字
          } else {
            return Number(val).toFixed(num);
          }
        }
        return val;
      } else {
        return val;
      }
    },
  },
  components: {
    Treeselect,
    ElSelectV2,
    DateRangePicker,
  },
  props: {
    defaultOptions: {
      type: Array,
      default: () => [],
    },
    defaultProps: {
      type: Object,
      default: () => {},
    },
    // 是否展示合计
    isShowSummary: {
      type: Boolean,
      default: false,
    },
    sumMethods: {
      type: Function,
      // 不像对象或数组的默认，这不是一个
      // 工厂函数。这会是一个用来作为默认值的函数
      default() {
        return "Default function";
      },
    },
    minHeight: {
      type: Number,
      default: 0,
    },
    tableHeight: {
      type: Number,
      default: window.innerHeight - 160,
    },
    expandedRows: {
      type: Array,
      default: () => [],
    },
    selectData: {
      type: Array,
      default: () => [],
    },
    // 根据状态展示按钮
    statusShowBtn: {
      type: Boolean,
      default: false,
    },
    // 分页数据
    pager: {
      type: Object,
      default: () => {
        return { current: 1, size: 10 };
      },
    },
    // 显示、隐藏分页
    hidePage: {
      type: Boolean,
      default: false,
    },
    // 显示表格序号
    showIndex: {
      type: Boolean,
      default: false,
    },
    showSelect: {
      type: Boolean,
      default: false,
    },
    footerShow: {
      type: Boolean,
      default: false,
    },
    configuration: {
      type: Array,
      default: () => [],
    },
    configurationArr: {
      type: Array,
      default: () => [],
    },
    size: String,
    tableData: {
      type: Object,
      default: () => {
        return {
          content: [],
          totalElements: 0,
        };
      },
    },
    deliveryButtonData: {
      type: Array,
      default: () => [],
    },
    deliveryButtonShow: {
      type: Boolean,
      default: true,
    },
    formName: {
      type: String,
      default: "formName",
    },
    loading: {
      type: Boolean,
      default: false,
    },
    funType: {
      type: String,
      default: "bill",
    },
    pageSizes: {
      type: Array,
      default: () => [10, 20, 50, 100, 200, 500],
    },
    //表格数据是否是html
    isHtml: {
      type: Boolean,
      default: () => {
        false;
      },
    },
    //其他工作量操作人
    isCustomSelect: {
      type: Boolean,
      default: () => false,
    },
    //表单 label宽度
    labelWidth: {
      type: String,
      default: "85px",
    },
  },
  beforeCreate() {
    AdvancedForm_that_ = this;
  },
  data() {
    return {
      scroll: "",
      title: "任务单",
      isEdit: false,
      headFormData: {},
      layout_type: "",
      layerId: "",
      buttonData:
        this.deliveryButtonData.length > 0
          ? this.deliveryButtonData
          : [
              {
                type: "success",
                icon: "el-icon-search",
                text: "搜索",
              },
              {
                type: "warning",
                icon: "el-icon-refresh-right",
                text: "重置",
              },
              {
                type: "primary",
                icon: "el-icon-edit",
                text: "编辑列",
              },
            ],
      query: {},
      selectedRow: {},
      cusTypes: [],
      // 客户查询
      cusQuery: {
        current: 1,
        size: 10,
      },
      customers: [],
      total: 0,
      getRowKey(row) {
        // 假设数据中有唯一的 id 字段
        return row.id;
      },
    };
  },
  computed: {
    fontSizeStyle: function () {
      let size1 = this.size;
      if (!size1) {
        size1 = "mini";
      }
      if (size1 === "mini") {
        return {
          fontSize: "12px",
        };
      } else if (size1 == "small") {
        return {
          fontSize: "13px",
        };
      } else if (val2) {
        let num = -1;
        switch (val2) {
          case "number":
            num = AdvancedForm_that_.numberDecimal;
            break;
          case "price":
            num = AdvancedForm_that_.priceDecimal;
            break;
          case "amount":
            num = AdvancedForm_that_.amountDecimal;
            break;
        }
        if (num > -1) {
          if (Number(val).toString() == "NaN") {
            return val; // 非数字
          } else {
            return Number(val).toFixed(num);
          }
        }
        return val;
      } else {
        return {
          fontSize: "15px",
        };
      }
    },
  },
  mounted() {
    bus.$on("refresh", this.layoutRefresh);
    this.configuration.forEach((item) => {
      if (
        item.inputType === "material_type" &&
        (!item.dataSource || item.dataSource.length < 1)
      ) {
        this.$set(this.headFormData, item.fieldName, null);
      } else {
        this.$set(this.headFormData, item.fieldName, "");
      }
    });
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("refresh");
  },
  methods: {
    /**
     * 表单校验 未通过字段
     * @returns string/boolean
     */
    validateFormDataFile() {
      let verifyFailedFields = null;
      this.$refs[this.formName].validate((valid, object) => {
        if (!valid) {
          verifyFailedFields = object;
        }
      });
      if (verifyFailedFields) {
        return validateTable(verifyFailedFields, this.configuration);
      }
      return false;
    },
    // 赋值表单对象数据
    copyFromData(originalFromData = {}) {
      this.configuration.forEach((item) => {
        if (
          (originalFromData[item.fieldName] != null ||
            originalFromData[item.fieldName] != "undefined") &&
          item.fieldName
        ) {
          if (originalFromData[item.fieldName]) {
            this.$set(
              this.headFormData,
              item.fieldName,
              this.judgeFieldName(originalFromData[item.fieldName])
              // Array.isArray(originalFromData[item.fieldName])
              //   ? originalFromData[item.fieldName]
              //   : originalFromData[item.fieldName] + ""
            );
          } else {
            this.$set(
              this.headFormData,
              item.fieldName,
              originalFromData[item.fieldName]
            );
          }
        }
      });
    },
    judgeFieldName(fieldName) {
      if (Object.prototype.toString.call(fieldName) === "[object Array]") {
        return fieldName;
      } else if (
        Object.prototype.toString.call(fieldName) === "[object Boolean]"
      ) {
        return fieldName;
      } else {
        return fieldName + "";
      }
    },
    /**
     * 编辑列/表单
     */
    columnConfig() {
      this.$layer.iframe({
        content: {
          content: ColumnConfig,
          parent: this,
          data: {
            formData: this.configurationArr,
            funType: this.funType,
          },
        },
        area: ["1000px", "650px"],
        title: "栏目设置",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(1000, 650),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
      });
    },
    /**
     * 编辑列更新
     */
    layoutRefresh() {
      this.$emit("layout_refresh");
    },
    /**
     * 表单搜索
     */
    validateFormData() {
      let isValid = false;
      this.$refs[this.formName].validate((valid) => {
        if (valid) {
          isValid = true;
        } else {
          isValid = false;
        }
      });
      return isValid;
    },
    /**
     * table数据更新
     */
    queryTableData() {
      this.$emit("queryTableData", this.pager);
    },
    handleCheckBoxChange(flag, item) {
      this.$emit("handleCheckBoxChange", flag, item);
    },
    handleSizeChange(val) {
      this.pager.size = val;
      this.queryTableData();
      this.$emit("update:pager", { current: val });
    },
    handleCurrentChange(val) {
      this.pager.current = val;
      this.queryTableData();
      this.$emit("update:pager", { current: val });
    },
    handleFormSelectChange(val, item) {
      this.$emit("selectChange", val, item);
    },
    handleFormInputChange(val, item) {
      this.$emit("inputChange", val, item);
    },
    handleFormInputChange2(val, item) {
      this.$emit("inputChange2", val, item);
    },
    handleTableVisibleChange(val, index, rowIndex) {
      this.$emit("tableVisibleChange", val, index, rowIndex);
    },
    handleSwitchChange(val, index, item) {
      this.$emit("switchChange", val, index, item);
    },
    // 图标点击
    toFullView(row, fieldName, index) {
      this.$emit("toFullView", row, fieldName, index);
    },
    handleLabelClick(item) {
      // console.log("labelClick", item)
      this.$emit("labelClick", item);
    },
    handleTableInputChange(val, item, index) {
      this.$nextTick(() => {
        let num = -1;
        if (item.fieldName.toLowerCase().indexOf("number") != -1) {
          num = localStorage.getItem("numberDecimal");
        }
        if (item.fieldName.toLowerCase().indexOf("price") != -1) {
          num = localStorage.getItem("priceDecimal");
        }
        if (item.fieldName.toLowerCase().indexOf("amount") != -1) {
          num = localStorage.getItem("amountDecimal");
        }
        if (item.fieldName.toLowerCase().indexOf("freight") != -1) {
          num = localStorage.getItem("amountDecimal");
        }
        if (item.fieldName.toLowerCase() == "afteramount") {
          num = -1;
        }
        if (num > -1) {
          val = val.replace("。", ".");
          val = val.replace(/[^\d.]/g, ""); // 先把非数字的都替换掉(空)，除了数字和.
          val = val.replace(/^\./g, ""); // 必须保证第一个为数字而不是.
          val = val.replace(/\.{3,}/g, ""); // 保证只有出现一个.而没有多个.
          val = val
            .replace(".", "$#$") // 保证.只出现一次，而不能出现两次以上
            .replace(/\./g, "")
            .replace("$#$", ".");
          if (parseFloat(val).toString() == "NaN") {
            this.tableData.content[index][item.fieldName] = "";
            return false; // 非数字
          } else {
            if (val.indexOf(".") > -1) {
              if (val.substr(val.indexOf(".") + 1).length > Number(num)) {
                val = val.substr(0, val.indexOf(".") + 1 + Number(num));
              }
            }
          }
          this.tableData.content[index][item.fieldName] = val;
        } else if (item.fieldName.toLowerCase() == "afteramount") {
          this.tableData.content[index][item.fieldName] = val;
        }
      });
    },

    /**
     * 单机form按钮操作
     */
    clickFormBtn(val) {
      switch (val) {
        case "el-icon-edit":
          // 配置
          this.columnConfig();
          break;
        case "el-icon-search": {
          // 搜索
          const valid = this.validateFormData();
          this.$emit("doSearch", valid, this.headFormData);
          break;
        }
        case "search": {
          // 搜索
          const valid = this.validateFormData();
          this.$emit("doSearch", valid, this.headFormData);
          break;
        }
        case "el-icon-refresh-right":
          // 重置
          this.resetForm();
          this.pager.current = 1;
          this.$emit("doReset");
          break;
        case "add":
          // 新增
          this.$emit("add");
          break;
      }
    },

    /**
     * 监听表单绑定值的变化
     */
    handleChange(val) {
      this.$emit("change", this.headFormData);
    },

    /**
     * 重置表单
     */
    resetForm() {
      this.$refs[this.formName].resetFields();
    },
    /**
     * 清空验证
     */
    clearValidate() {
      this.$nextTick(() => {
        this.$refs[this.formName].clearValidate();
      });
    },
    /**
     * 表单dialog弹窗
     */
    handleFormClick(fieldName) {
      this.$emit("chooseDialog", fieldName);
    },
    /**
     * textarea弹窗
     */
    handleTextareaDblclick(fieldName) {
      this.$emit("dblclick", fieldName);
    },
    /**
     * table操作按钮
     */
    handleTableClick(val, val2, index) {
      this.$emit("tableBtnClick", val, val2, index);
    },
    handleClick(val, item) {
      this.$emit("dateChange", val, item);
      // console.log(this.headFormData)
    },
    /**
     * selectionChange
     */
    selectionChange(val) {
      this.$emit("selection_change", val);
    },
    /**
     * exChange
     */
    exChange(row, expandedRows) {
      this.$emit("ex_change", row, expandedRows);
    },
    /* 判断当前表格勾选的是选中的还是取消选中的 */

    onTableSelect(selection, row) {
      // console.log("onTableSelect")
      this.$emit("select", selection, row);
    },
    selectionRowAll(data) {
      this.$emit("select-all", data);
    },
    /**
     * handleTableChange
     */
    handleTableChange(row, fieldName, index) {
      const val = row[fieldName];
      this.$emit("cell_change", val, this.tableData);
      this.$emit("row_change", row, fieldName, index, this.tableData);
    },
    /**
     * handleTableBlur
     */
    handleTableBlur(row, fieldName, index) {
      const val = row[fieldName];
      this.$emit("row_blur", row, fieldName, index, this.tableData);
    },
    handleTableFocus(row, fieldName, index) {
      this.$emit("row_focus", row, fieldName, index, this.tableData);
    },
    /**
     * handleHeaderDragend
     */
    handleTableRowDblClick(row, column, event) {
      this.$emit('row-dblclick', row, column, event);
    },
    handleHeaderDragend(newWidth, oldWidth, column, event) {
      const docId = this.$store.getters.docId;
      // 防止编辑列拖拽后，滚动条自动跳到最前面
      const configuration = JSON.parse(JSON.stringify(this.configuration));
      // console.log("handleHeaderDragend", configuration);
      for (let j = configuration.length - 1; j >= 0; j--) {
        if (configuration[j].id == undefined || configuration[j].id == null) {
          configuration.splice(j, 1);
        }
      }
      const layoutId = configuration[0].layoutId;
      const COPY_LAYOUT_DATA = JSON.parse(sessionStorage.getItem("LAYOUT_DATA"));

      if (
        docId.docId &&
        (docId.layoutDown == this.configuration[0].layoutId ||
          docId.layoutMiddle == this.configuration[0].layoutId) &&
        !docId.isAdd
      ) {
        // 专门为保养计划 保养任务布局服务
        configuration.forEach((item) => {
          if (item.fieldName == column.property) {
            item.width = newWidth;
          }
          item.docId = docId.docId;
        });
        const layoutData = COPY_LAYOUT_DATA.filter(
          (item) => item.id === layoutId
        )[0];
        configuration.forEach((item) => {
          if (item.fieldName == column.property) {
            item.width = newWidth;
          }
          item.docId = null;
          for (let i = 0; i < layoutData.layoutDetailsDtos.length; i++) {
            const res = layoutData.layoutDetailsDtos[i];
            if (res.id == item.id) {
              item.dataSource = res.dataSource;
            }
          }
        });
        layoutData.layoutDetailsDtos = configuration;
        layoutData.layoutDetailsDtos.forEach((res) => {
          if (res.required === true) {
            if (
              res.inputType === "select" ||
              res.inputType === "date" ||
              res.inputType === "datetime" ||
              res.inputType === "dialog"
            ) {
              res.validateRules = [
                { required: true, message: "必填项", trigger: "change" },
              ];
            }
            if (res.inputType === "input" || res.inputType === "textarea") {
              res.validateRules = [
                { required: true, message: "必填项", trigger: "blur" },
              ];
            }
            if (res.inputType === "number") {
              res.validateRules = [
                {
                  type: "string",
                  required: true,
                  message: "必填项",
                  trigger: "blur",
                },
                { pattern: "^d+(.d+)?$", message: "数值格式不正确" },
              ];
            }
          }
          if (res.required === false) {
            res.validateRules = [];
            if (res.inputType === "number") {
              res.validateRules = [
                { pattern: "^d+(.d+)?$", message: "数值格式不正确" },
              ];
            }
          }
          if (!res.dataSource || res.dataSource.length === 0) {
            res.dataSource = "";
          }
        });
        updateDoc(layoutData).then((res) => {
          if (res.success) {
            bus.$emit("docIdRefresh");
          }
        });
      } else {
        const layoutData = COPY_LAYOUT_DATA.filter(
          (item) => item.id === layoutId
        )[0];
        configuration.forEach((item) => {
          if (item.fieldName == column.property) {
            item.width = newWidth;
          }
          item.docId = null;
          for (let i = 0; i < layoutData.layoutDetailsDtos.length; i++) {
            const res = layoutData.layoutDetailsDtos[i];
            if (res.id == item.id) {
              item.dataSource = res.dataSource;
            }
          }
        });

        layoutData.layoutDetailsDtos = configuration;
        layoutData.layoutDetailsDtos.forEach((res) => {
          if (res.required === true) {
            if (
              res.inputType === "select" ||
              res.inputType === "date" ||
              res.inputType === "datetime" ||
              res.inputType === "dialog"
            ) {
              res.validateRules = [
                { required: true, message: "必填项", trigger: "change" },
              ];
            }
            if (res.inputType === "input" || res.inputType === "textarea") {
              res.validateRules = [
                { required: true, message: "必填项", trigger: "blur" },
              ];
            }
            if (res.inputType === "number") {
              res.validateRules = [
                {
                  type: "string",
                  required: true,
                  message: "必填项",
                  trigger: "blur",
                },
                { pattern: "^d+(.d+)?$", message: "数值格式不正确" },
              ];
            }
          }
          if (res.required === false) {
            res.validateRules = [];
            if (res.inputType === "number") {
              res.validateRules = [
                { pattern: "^d+(.d+)?$", message: "数值格式不正确" },
              ];
            }
          }
          if (!res.dataSource || res.dataSource.length === 0) {
            res.dataSource = "";
          }
        });
        request({
          url: "acl/layout",
          method: "put",
          data: JSON.stringify(layoutData),
        })
          .then((res) => {
            if (res.success) {
              sessionStorage.removeItem("LAYOUT_DATA");
              // 此处设置缓存是带有 操作栏
              sessionStorage.setItem(
                "LAYOUT_DATA",
                JSON.stringify(COPY_LAYOUT_DATA)
              );

              // 重新获取缓存，将操作栏去除重新设置
              const LAYOUT_DATA = JSON.parse(
                sessionStorage.getItem("LAYOUT_DATA")
              );
              LAYOUT_DATA.forEach((item) => {
                const index = item.layoutDetailsDtos.findIndex(
                  (item) => item.label === "操作"
                );
                if (index > 0) {
                  item.layoutDetailsDtos.splice(index, 1);
                }
              });
              sessionStorage.setItem("LAYOUT_DATA", JSON.stringify(LAYOUT_DATA));
              // 更新vuex layout数据
              this.$store.commit("SET_LAYOUT_DATA", LAYOUT_DATA);
            }
          })
          .catch((err) => {
            this.$message.error("发生未知错误或服务器未连接，请稍后重试");
            this.$layer.close(this.layerid);
          });
      }
    },

    /**
     *返回表单数据
     */
    returnFormData() {
      return this.headFormData;
    },
    /**
     *取消dialog点击事件
     */
    cancelClick() {
      return false;
    },
    /**
     * 表头 select 自定义过滤
     */
    filter(v, index) {
      if (v === null || v === "") {
        this.configuration[index].dataSource =
          this.configuration[index].dataSourceCopy;
        return;
      }
      const options = this.configuration[index].dataSource;
      if (Array.isArray(options)) {
        const copy = JSON.parse(
          JSON.stringify(this.configuration[index].dataSourceCopy)
        );
        this.configuration[index].dataSource = copy.filter((item) => {
          // 如果直接包含输入值直接返回true
          if (item.label) {
            if (item.label.toUpperCase().indexOf(v.toUpperCase()) != -1) {
              return true;
            }
            // 输入值拼音d
            return PinyinMatch.match(item.label, v);
          }
        });
      }
    },
    /**
     * 表头select下拉框隐藏时恢复数据
     */
    handleVisibleChange(v, index) {
      if (!v && Array.isArray(this.configuration[index].dataSource)) {
        setTimeout(() => {
          this.configuration[index].dataSource =
            this.configuration[index].dataSourceCopy;
        }, 500);
      }
    },
    handleSelectClear(val, index) {
      this.$emit("handleSelectClear", val, index);
    },
    handleCellClick(row, fieldName, index) {
      this.$emit("cell_click", row, fieldName, index);
    },
    // 符合条件的横行数据设置颜色
    tableRowClassName({ row, rowIndex }) {
      if (row.hilight == 1) {
        // console.log(row.hilight)
        return "danger-row";
      } else if (row.hilight == 2) {
        return "warning-row";
      } else if (row.hilight == 3) {
        return "success-row";
      } else {
        return "";
      }
    },
    // treeselect 加载更多
    loadTypes({ action, parentNode, callback }) {
      if (action === LOAD_CHILDREN_OPTIONS) {
        queryMatType({ enabled: true, pid: parentNode.id }).then((res) => {
          parentNode.children = res.data.content.map(function (obj) {
            if (obj.hasChildren) {
              obj.children = null;
            }
            return obj;
          });
          setTimeout(() => {
            callback();
          }, 200);
        });
      }
    },
    // 请求客户数据
    getCustomer(query) {
      if (query.customerTypeId === null || query.customerTypeId === "") {
        query.customerTypeId = undefined;
      } else if (query.blurry === null || query.blurry === "") {
        query.blurry = undefined;
      }
      const params = { ...query };
      const cusUrl = "/base/customer";
      initData(cusUrl, params).then((res) => {
        if (res.success) {
          this.customers = res.data.content;
          this.total = res.data.totalElements;
        }
      });
    },
    // 触发客户类型呢搜索
    cusTypeChange(e) {
      if (e) {
        this.getCusType();
      }
    },

    // 获取客户类型
    getCusType() {
      const cusUrl = "/base/customer/customerType";
      initData(cusUrl).then((res) => {
        if (res.success) {
          this.cusTypes = res.data.content;
        }
      });
    },
    // 清除客户
    clearCusId() {
      this.query.customerId = undefined;
      this.query.cusName = undefined;
    },
    // 表格行选择改变触发事件
    handleCustomerCurrentChange(val) {
      if (val !== null) {
        this.selectedRow = { ...val };
        this.query.customerId = this.selectedRow.id;
        this.query.cusName = this.selectedRow.name;
      }
      this.$forceUpdate();
    },
    // 双击表格行关闭el-popover
    handleDblClick() {
      this.$refs.popover[0].doClose();
    },
    // 客户搜索-页码变动
    pageChange(val) {
      this.cusQuery.current = val;
      this.getCustomer(this.cusQuery);
    },
  },
};
</script>
<style lang="scss" scoped>
.selectTitle {
  display: flex;
  padding: 0 40px 0 20px;
  font-size: 16px;
  > span {
    width: 165px;
    flex: 0 0 165px;
    text-align: center;
    font-weight: 600;
  }
}
.el-button-group {
  //针对 单据页面的表格操作列样式修改
  .el-button--text {
    margin: 5px 7px;
    padding: 7px;
  }
}
</style>
<style scoped>
/* .my_table >>> .el-table__row>td{
  border: none;
} */

#app {
  font-family: "Avenir", Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
}

.el-input__suffix {
  cursor: pointer;
}

::v-deep .el-table th.gutter {
  display: table-cell !important;
}

.corp-btns {
  display: flex;
  justify-content: flex-start;
  align-items: flex-start;
}

::v-deep .el-input.is-disabled .el-input__inner {
  background-color: #fff;
  border-color: #dfe4ed;
  color: #000;
  cursor: not-allowed;
}

::v-deep .el-textarea.is-disabled .el-textarea__inner {
  background-color: #fff;
  border-color: #dfe4ed;
  color: #000;
  cursor: not-allowed;
}

::v-deep .el-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

::v-deep .el-form {
  background-color: #e2e0e1;
  border-radius: 5px;
  padding-top: 10px;
}

.form-ele {
  background-color: #fff;
}

::v-deep body {
  font-family: Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB,
    Microsoft YaHei, Arial, sans-serif;
}

::v-deep .table-th .el-table thead th {
  height: 29px !important;
  padding: 0 !important;
  background-color: #999da5 !important;
  color: #fff !important;
}

.reditem ::v-deep .el-form-item__label {
  color: #f56c6c;
}

/* 表格水平滚动条 */
::v-deep .el-table__body-wrapper::-webkit-scrollbar {
  height: 10px !important;
}

::v-deep .vue-treeselect {
  line-height: 28px !important;
}

::v-deep .vue-treeselect .vue-treeselect__placeholder {
  line-height: 28px !important;
}

::v-deep .vue-treeselect .vue-treeselect__control {
  height: 28px !important;
}

::v-deep .vue-treeselect .vue-treeselect__input-container input {
  height: 28px !important;
}

#inputPop ::v-deep input {
  height: 28px;
}
</style>

<style>
.el-table .danger-row {
  color: #f56c6c !important;
}

.el-table .warning-row {
  color: #e6a23c !important;
}

.el-table .success-row {
  color: #67c23a !important;
}

.tableForm .el-form-item {
  margin-bottom: 0px !important;
}

.tableForm {
  background: #fff !important;
}
</style>
